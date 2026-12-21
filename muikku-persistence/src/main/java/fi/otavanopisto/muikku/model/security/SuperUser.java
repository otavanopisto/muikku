package fi.otavanopisto.muikku.model.security;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;

import fi.otavanopisto.muikku.model.users.UserEntity;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class SuperUser extends UserEntity {
  
}
