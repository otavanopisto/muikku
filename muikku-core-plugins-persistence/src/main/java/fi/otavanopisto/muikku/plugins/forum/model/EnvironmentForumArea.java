package fi.otavanopisto.muikku.plugins.forum.model;

import jakarta.persistence.Entity;
import jakarta.persistence.PrimaryKeyJoinColumn;

@Entity
@PrimaryKeyJoinColumn(name="id")
public class EnvironmentForumArea extends ForumArea {

}
