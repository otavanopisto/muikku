package fi.otavanopisto.muikku.plugins.ceepos.model;

import java.util.Date;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class CeeposStudyTimeOrder extends CeeposOrder {

  public Date getPreStudyTimeEnd() {
    return preStudyTimeEnd;
  }

  public void setPreStudyTimeEnd(Date preStudyTimeEnd) {
    this.preStudyTimeEnd = preStudyTimeEnd;
  }

  public Date getPostStudyTimeEnd() {
    return postStudyTimeEnd;
  }

  public void setPostStudyTimeEnd(Date postStudyTimeEnd) {
    this.postStudyTimeEnd = postStudyTimeEnd;
  }

  @Temporal (value=TemporalType.DATE)
  private Date preStudyTimeEnd;

  @Temporal (value=TemporalType.DATE)
  private Date postStudyTimeEnd;

}