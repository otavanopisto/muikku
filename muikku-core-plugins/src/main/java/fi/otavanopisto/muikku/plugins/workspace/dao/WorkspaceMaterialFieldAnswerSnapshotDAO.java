package fi.otavanopisto.muikku.plugins.workspace.dao;

import java.util.Date;
import java.util.List;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.workspace.model.WorkspaceMaterialFieldAnswerSnapshot;
import fi.otavanopisto.muikku.plugins.workspace.model.WorkspaceMaterialFieldAnswerSnapshot_;

public class WorkspaceMaterialFieldAnswerSnapshotDAO extends CorePluginsDAO<WorkspaceMaterialFieldAnswerSnapshot> {

  private static final long serialVersionUID = 4624151587633750125L;
  
  public WorkspaceMaterialFieldAnswerSnapshot create(Long workspaceMaterialFieldId, Long userEntityId, String value) {
    WorkspaceMaterialFieldAnswerSnapshot snapshot = new WorkspaceMaterialFieldAnswerSnapshot();
    snapshot.setDate(new Date());
    snapshot.setUserEntityId(userEntityId);
    snapshot.setValue(value);
    snapshot.setWorkspaceMaterialFieldId(workspaceMaterialFieldId);
    return persist(snapshot);
  }

  public List<WorkspaceMaterialFieldAnswerSnapshot> listByWorkspaceMaterialFieldIdAndUserEntityId(Long workspaceMaterialFieldId, Long userEntityId) {
    EntityManager entityManager = getEntityManager();

    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<WorkspaceMaterialFieldAnswerSnapshot> criteria = criteriaBuilder.createQuery(WorkspaceMaterialFieldAnswerSnapshot.class);
    Root<WorkspaceMaterialFieldAnswerSnapshot> root = criteria.from(WorkspaceMaterialFieldAnswerSnapshot.class);
    criteria.select(root);
    criteria.where(
        criteriaBuilder.and(
          criteriaBuilder.equal(root.get(WorkspaceMaterialFieldAnswerSnapshot_.workspaceMaterialFieldId), workspaceMaterialFieldId),
          criteriaBuilder.equal(root.get(WorkspaceMaterialFieldAnswerSnapshot_.userEntityId), userEntityId)
        )
    );

    return entityManager.createQuery(criteria).getResultList();
  }
  
  public void delete(WorkspaceMaterialFieldAnswerSnapshot workspaceMaterialFieldAnswerSnapshot) {
    super.delete(workspaceMaterialFieldAnswerSnapshot);
  }

}
