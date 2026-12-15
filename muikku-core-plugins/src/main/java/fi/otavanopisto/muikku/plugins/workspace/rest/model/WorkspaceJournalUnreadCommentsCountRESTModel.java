package fi.otavanopisto.muikku.plugins.workspace.rest.model;

import java.util.Map;

public class WorkspaceJournalUnreadCommentsCountRESTModel {

  public WorkspaceJournalUnreadCommentsCountRESTModel(Long total, Map<Long, Long> byUserEntityId) {
    this.total = total;
    this.byUserEntityId = byUserEntityId;
  }
  
  public Long getTotal() {
    return total;
  }

  public void setTotal(Long total) {
    this.total = total;
  }

  public Map<Long, Long> getByUserEntityId() {
    return byUserEntityId;
  }

  public void setByUserEntityId(Map<Long, Long> byUserEntityId) {
    this.byUserEntityId = byUserEntityId;
  }

  private Long total;
  private Map<Long, Long> byUserEntityId;

}
