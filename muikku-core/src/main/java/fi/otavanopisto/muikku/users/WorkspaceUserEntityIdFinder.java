package fi.otavanopisto.muikku.users;

import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.transaction.Transactional.TxType;

import fi.otavanopisto.muikku.model.workspace.WorkspaceEntity;
import fi.otavanopisto.muikku.model.workspace.WorkspaceUserEntity;
import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;

public class WorkspaceUserEntityIdFinder {

  @Inject
  private WorkspaceUserEntityController workspaceUserEntityController;

  @Transactional (value = TxType.REQUIRES_NEW)
  public Long findWorkspaceUserEntityId(WorkspaceEntity workspaceEntity, SchoolDataIdentifier userIdentifier) {
    WorkspaceUserEntity workspaceUserEntity = workspaceUserEntityController.findWorkspaceUserByWorkspaceEntityAndUserIdentifier(workspaceEntity, userIdentifier);
    return workspaceUserEntity == null ? null : workspaceUserEntity.getId();
  }

}
