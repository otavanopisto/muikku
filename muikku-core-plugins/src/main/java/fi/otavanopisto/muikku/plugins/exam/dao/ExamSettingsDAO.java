package fi.otavanopisto.muikku.plugins.exam.dao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.exam.model.ExamSettings;
import fi.otavanopisto.muikku.plugins.exam.model.ExamSettings_;

public class ExamSettingsDAO extends CorePluginsDAO<ExamSettings> {

  private static final long serialVersionUID = -8807476686994502077L;
  
  public ExamSettings create(Long workspaceFolderId, String settingsJson) {
    ExamSettings settings = new ExamSettings();
    settings.setWorkspaceFolderId(workspaceFolderId);
    settings.setSettings(settingsJson);
    return persist(settings);
  }
  
  public ExamSettings update(ExamSettings settings, String settingsJson) {
    settings.setSettings(settingsJson);
    return persist(settings);
  }
  
  public ExamSettings findByWorkspaceFolderId(Long workspaceFolderId) {
    EntityManager entityManager = getEntityManager();
    
    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<ExamSettings> criteria = criteriaBuilder.createQuery(ExamSettings.class);
    Root<ExamSettings> root = criteria.from(ExamSettings.class);
    criteria.select(root);
    criteria.where(
      criteriaBuilder.equal(root.get(ExamSettings_.workspaceFolderId), workspaceFolderId)
    );

    return getSingleResult(entityManager.createQuery(criteria));
  }

}
