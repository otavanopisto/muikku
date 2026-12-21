package fi.otavanopisto.muikku.model.users;

import java.util.Date;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = { "flag_id", "studentIdentifier_id" })
  }
)
public class FlagStudent {

	public Long getId() {
		return id;
	}
	
	public Flag getFlag() {
    return flag;
  }
	
	public void setFlag(Flag flag) {
    this.flag = flag;
  }

	public UserSchoolDataIdentifier getStudentIdentifier() {
    return studentIdentifier;
  }
	
	public void setStudentIdentifier(UserSchoolDataIdentifier studentIdentifier) {
    this.studentIdentifier = studentIdentifier;
  }
	
	public Date getCreated() {
    return created;
  }
	
	public void setCreated(Date created) {
    this.created = created;
  }
	
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
  
  @ManyToOne
  private Flag flag;

	@ManyToOne
  private UserSchoolDataIdentifier studentIdentifier;
  
  @Temporal (TemporalType.TIMESTAMP)
  @Column (nullable = false)
  private Date created;
}