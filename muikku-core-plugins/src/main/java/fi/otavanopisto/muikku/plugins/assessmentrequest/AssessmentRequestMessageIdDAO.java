package fi.otavanopisto.muikku.plugins.assessmentrequest;


import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.model.workspace.WorkspaceUserEntity;
import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.communicator.model.CommunicatorMessageId;


public class AssessmentRequestMessageIdDAO extends CorePluginsDAO<AssessmentRequestMessageId> {

  private static final long serialVersionUID = 6322868515683530647L;

  public AssessmentRequestMessageId create(WorkspaceUserEntity workspaceUserEntity, CommunicatorMessageId communicatorMessageId) {
    AssessmentRequestMessageId assessmentRequestMessageId = new AssessmentRequestMessageId();
    
    assessmentRequestMessageId.setWorkspaceUserId(workspaceUserEntity.getId());
    assessmentRequestMessageId.setCommunicatorMessageId(communicatorMessageId.getId());
    
    getEntityManager().persist(assessmentRequestMessageId);
    
    return assessmentRequestMessageId;
  }
  
  public AssessmentRequestMessageId findByWorkspaceUser(WorkspaceUserEntity workspaceUserEntity) {
    EntityManager entityManager = getEntityManager(); 
    
    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<AssessmentRequestMessageId> criteria = criteriaBuilder.createQuery(AssessmentRequestMessageId.class);
    Root<AssessmentRequestMessageId> root = criteria.from(AssessmentRequestMessageId.class);
    criteria.select(root);
    criteria.where(
        criteriaBuilder.equal(root.get(AssessmentRequestMessageId_.workspaceUserId), workspaceUserEntity.getId())
    );
    
    return getSingleResult(entityManager.createQuery(criteria));
  }

  public AssessmentRequestMessageId updateMessageId(AssessmentRequestMessageId assessmentRequestMessageId, CommunicatorMessageId communicatorMessageId) {
    assessmentRequestMessageId.setCommunicatorMessageId(communicatorMessageId.getId());
    
    getEntityManager().persist(assessmentRequestMessageId);
    
    return assessmentRequestMessageId;
  }
  
  
}
