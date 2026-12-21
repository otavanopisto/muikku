package fi.otavanopisto.muikku.plugins.timed.notifications;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.Date;
import java.util.List;

import jakarta.enterprise.context.Dependent;
import jakarta.enterprise.inject.Any;
import jakarta.enterprise.inject.Instance;
import jakarta.inject.Inject;

import fi.otavanopisto.muikku.model.users.EnvironmentRoleArchetype;
import fi.otavanopisto.muikku.model.users.OrganizationEntity;
import fi.otavanopisto.muikku.plugins.timed.notifications.dao.NeverLoggedInNotificationDAO;
import fi.otavanopisto.muikku.plugins.timed.notifications.model.NeverLoggedInNotification;
import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;
import fi.otavanopisto.muikku.search.SearchProvider;
import fi.otavanopisto.muikku.search.SearchResult;

@Dependent
public class NeverLoggedInNotificationController {

  @Inject
  @Any
  private Instance<SearchProvider> searchProviders;
  
  @Inject
  private NeverLoggedInNotificationDAO neverLoggedInNotificationDAO;
  
  public SearchResult searchActiveStudents(List<OrganizationEntity> activeOrganizations, Collection<Long> groups, int firstResult, int maxResults, List<SchoolDataIdentifier> excludeSchoolDataIdentifiers, Date studiesStartedBefore){
    SearchProvider searchProvider = getProvider("elastic-search");
    return searchProvider.searchUsers(activeOrganizations, null, null, null, Collections.singleton(EnvironmentRoleArchetype.STUDENT), groups, 
        null, null, false, true, true, firstResult, maxResults, null, excludeSchoolDataIdentifiers, 
        studiesStartedBefore, null, false);
  }

  public List<SchoolDataIdentifier> listNotifiedSchoolDataIdentifiersAfter(Date date){
    List<SchoolDataIdentifier> results = new ArrayList<>();
    List<NeverLoggedInNotification> neverLoggedInNotifications = neverLoggedInNotificationDAO.listByDateAfter(date);
    for (NeverLoggedInNotification neverLoggedInNotification : neverLoggedInNotifications) {
      results.add(SchoolDataIdentifier.fromId(neverLoggedInNotification.getStudentIdentifier()));
    }
    return results;
  }
  
  public NeverLoggedInNotification createNeverLoggedInNotification(SchoolDataIdentifier studentIdentifier){
    return neverLoggedInNotificationDAO.create(studentIdentifier.toId(), new Date());
  }

  public NeverLoggedInNotification findLatestByUserIdentifier(SchoolDataIdentifier identifier) {
    return neverLoggedInNotificationDAO.findLatestByUserIdentifier(identifier);
  }
  
  private SearchProvider getProvider(String name) {
    for (SearchProvider searchProvider : searchProviders) {
      if (name.equals(searchProvider.getName())) {
        return searchProvider;
      }
    }
    return null;
  }

}
