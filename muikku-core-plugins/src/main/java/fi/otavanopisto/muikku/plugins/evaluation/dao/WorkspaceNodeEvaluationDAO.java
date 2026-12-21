package fi.otavanopisto.muikku.plugins.evaluation.dao;

import java.util.Date;
import java.util.List;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.evaluation.model.WorkspaceNodeEvaluation;
import fi.otavanopisto.muikku.plugins.evaluation.model.WorkspaceNodeEvaluationType;
import fi.otavanopisto.muikku.plugins.evaluation.model.WorkspaceNodeEvaluation_;

public class WorkspaceNodeEvaluationDAO extends CorePluginsDAO<WorkspaceNodeEvaluation> {

  private static final long serialVersionUID = 3327224161244826382L;
  
  public WorkspaceNodeEvaluation create(
      Long studentEntityId,
      Long workspaceNodeId,
      String gradingScaleIdentifier,
      String gradingScaleSchoolDataSource,
      String gradeIdentifier,
      String gradeSchoolDataSource,
      Long assessorEntityId,
      Date evaluated,
      String verbalAssessment,
      Double points,
      WorkspaceNodeEvaluationType evaluationType) {
    WorkspaceNodeEvaluation evaluation = new WorkspaceNodeEvaluation();
    evaluation.setAssessorEntityId(assessorEntityId);
    evaluation.setEvaluated(evaluated);
    evaluation.setGradingScaleIdentifier(gradingScaleIdentifier);
    evaluation.setGradingScaleSchoolDataSource(gradingScaleSchoolDataSource);
    evaluation.setGradeIdentifier(gradeIdentifier);
    evaluation.setGradeSchoolDataSource(gradeSchoolDataSource);
    evaluation.setStudentEntityId(studentEntityId);
    evaluation.setVerbalAssessment(verbalAssessment);
    evaluation.setWorkspaceNodeId(workspaceNodeId);
    evaluation.setEvaluationType(evaluationType);
    evaluation.setPoints(points);
    
    return persist(evaluation);
  }

  public WorkspaceNodeEvaluation update(
      WorkspaceNodeEvaluation evaluation, 
      String gradingScaleIdentifier, 
      String gradingScaleSchoolDataSource, 
      String gradeIdentifier, 
      String gradeSchoolDataSource,
      Long assessorEntityId, 
      Date evaluated, 
      String verbalAssessment,
      Double points,
      WorkspaceNodeEvaluationType evaluationType) {

    evaluation.setGradingScaleIdentifier(gradingScaleIdentifier);
    evaluation.setGradingScaleSchoolDataSource(gradingScaleSchoolDataSource);
    evaluation.setGradeIdentifier(gradeIdentifier);
    evaluation.setGradeSchoolDataSource(gradeSchoolDataSource);
    evaluation.setAssessorEntityId(assessorEntityId);
    evaluation.setEvaluated(evaluated);
    evaluation.setVerbalAssessment(verbalAssessment);
    evaluation.setPoints(points);
    evaluation.setEvaluationType(evaluationType);

    return persist(evaluation);
  }

  public WorkspaceNodeEvaluation findByWorkspaceNodeIdAndStudentEntityId(Long workspaceNodeId, Long studentEntityId) {
    EntityManager entityManager = getEntityManager(); 
    
    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<WorkspaceNodeEvaluation> criteria = criteriaBuilder.createQuery(WorkspaceNodeEvaluation.class);
    Root<WorkspaceNodeEvaluation> root = criteria.from(WorkspaceNodeEvaluation.class);
    criteria.select(root);
    criteria.where(
      criteriaBuilder.and(
        criteriaBuilder.equal(root.get(WorkspaceNodeEvaluation_.workspaceNodeId), workspaceNodeId),
        criteriaBuilder.equal(root.get(WorkspaceNodeEvaluation_.studentEntityId), studentEntityId)
      )
    );

    return getSingleResult(entityManager.createQuery(criteria));
  }

  public List<Long> listIdsByUserEntityId(Long userEntityId) {
    EntityManager entityManager = getEntityManager();

    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<Long> criteria = criteriaBuilder.createQuery(Long.class);
    Root<WorkspaceNodeEvaluation> root = criteria.from(WorkspaceNodeEvaluation.class);
    criteria.select(root.get(WorkspaceNodeEvaluation_.id));
    criteria.where(
      criteriaBuilder.equal(root.get(WorkspaceNodeEvaluation_.studentEntityId), userEntityId)
    );

    return entityManager.createQuery(criteria).getResultList();
  }

  // Only used by acceptance testing 
  public List<WorkspaceNodeEvaluation> listByWorkspaceNodeId(Long workspaceNodeId) {
    EntityManager entityManager = getEntityManager(); 
    
    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<WorkspaceNodeEvaluation> criteria = criteriaBuilder.createQuery(WorkspaceNodeEvaluation.class);
    Root<WorkspaceNodeEvaluation> root = criteria.from(WorkspaceNodeEvaluation.class);
    criteria.select(root);
    criteria.where(
      criteriaBuilder.and(
        criteriaBuilder.equal(root.get(WorkspaceNodeEvaluation_.workspaceNodeId), workspaceNodeId)
      )
    );
    return entityManager.createQuery(criteria).getResultList();
  }

  public void delete(WorkspaceNodeEvaluation e) {
    super.delete(e);
  }
 
}
