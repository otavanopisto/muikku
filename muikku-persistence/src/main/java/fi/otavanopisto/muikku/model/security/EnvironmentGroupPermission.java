package fi.otavanopisto.muikku.model.security;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class EnvironmentGroupPermission extends GroupPermission {

}
