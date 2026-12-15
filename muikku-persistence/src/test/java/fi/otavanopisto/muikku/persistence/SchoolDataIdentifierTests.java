package fi.otavanopisto.muikku.persistence;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

import fi.otavanopisto.muikku.schooldata.SchoolDataIdentifier;

public class SchoolDataIdentifierTests {

  @Test
  public void testEquals() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", "datasource");

    assertTrue(sdi1.equals(sdi1));
  }

  @Test
  public void testEquals2() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", "datasource");
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier("identifier", "datasource");

    assertTrue(sdi1.equals(sdi2));
  }
  
  @Test
  public void testEquals3() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier(null, "datasource");
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier(null, "datasource");

    assertTrue(sdi1.equals(sdi2));
  }
  
  @Test
  public void testEquals4() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", null);
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier("identifier", null);

    assertTrue(sdi1.equals(sdi2));
  }
  
  @Test
  public void testEquals5() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier(null, null);
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier(null, null);

    assertTrue(sdi1.equals(sdi2));
  }
  
  @Test
  public void testNotEquals1() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", "datasource");
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier("identifier2", "datasource");

    assertFalse(sdi1.equals(sdi2));
  }
  
  @Test
  public void testNotEquals2() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", "datasource");
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier("identifier", "datasource2");

    assertFalse(sdi1.equals(sdi2));
  }
  
  @Test
  public void testNotEquals3() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", "datasource");
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier(null, "datasource");

    assertFalse(sdi1.equals(sdi2));
  }
  
  @Test
  public void testNotEquals4() {
    SchoolDataIdentifier sdi1 = new SchoolDataIdentifier("identifier", "datasource");
    SchoolDataIdentifier sdi2 = new SchoolDataIdentifier("identifier", null);

    assertFalse(sdi1.equals(sdi2));
  }
  
}
