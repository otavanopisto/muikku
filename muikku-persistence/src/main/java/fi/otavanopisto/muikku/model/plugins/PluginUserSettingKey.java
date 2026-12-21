package fi.otavanopisto.muikku.model.plugins;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.validation.constraints.NotNull;

import jakarta.validation.constraints.NotEmpty;

@Entity
@Table (
  uniqueConstraints = {
    @UniqueConstraint (columnNames = { "plugin", "name" } )   
  }    
)
public class PluginUserSettingKey {

  /**
   * Returns internal unique id
   * 
   * @return Internal unique id
   */
  public Long getId() {
    return id;
  }

  public String getPlugin() {
		return plugin;
	}
  
  public void setPlugin(String plugin) {
		this.plugin = plugin;
	}
  
  public String getName() {
		return name;
	}
  
  public void setName(String name) {
		this.name = name;
	}

  @Id
  @GeneratedValue (strategy = GenerationType.IDENTITY)
  private Long id;
  
  @Column (nullable = false)
  @NotNull
  @NotEmpty
  private String plugin;
  
  @Column (nullable = false)
  @NotNull
  @NotEmpty
  private String name;
}
