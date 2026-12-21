package fi.otavanopisto.muikku.plugins.announcer.dao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.CriteriaQuery;
import jakarta.persistence.criteria.Root;

import fi.otavanopisto.muikku.plugins.CorePluginsDAO;
import fi.otavanopisto.muikku.plugins.announcer.model.AnnouncementCategory;
import fi.otavanopisto.muikku.plugins.announcer.model.AnnouncementCategory_;

public class AnnouncementCategoryDAO extends CorePluginsDAO<AnnouncementCategory> {
	
  private static final long serialVersionUID = -3741200400638046071L;

  public AnnouncementCategory create(String categoryName, Long color) {
    AnnouncementCategory announcementCategory = new AnnouncementCategory();
    announcementCategory.setCategoryName(categoryName);
    announcementCategory.setColor(color);
    
    return persist(announcementCategory);
 }
  
  public AnnouncementCategory findByName(String name) {
    EntityManager entityManager = getEntityManager();

    CriteriaBuilder criteriaBuilder = entityManager.getCriteriaBuilder();
    CriteriaQuery<AnnouncementCategory> criteria = criteriaBuilder.createQuery(AnnouncementCategory.class);
    Root<AnnouncementCategory> root = criteria.from(AnnouncementCategory.class);
    criteria.select(root);
    criteria.where(criteriaBuilder.equal(root.get(AnnouncementCategory_.categoryName), name));

    return getSingleResult(entityManager.createQuery(criteria));
  }
  
  public AnnouncementCategory updateCategory(AnnouncementCategory announcementCategory, String category, Long color) {
    announcementCategory.setCategoryName(category);
    announcementCategory.setColor(color);
    return persist(announcementCategory);
  }
  
  public void delete(AnnouncementCategory announcementCategory){
    super.delete(announcementCategory);
  }
}
