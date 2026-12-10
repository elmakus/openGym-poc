package ch.duartesantos.opengym;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class AccentThemeTest {
    @Test
    public void presetKeysMapToThemselves() {
        for (int i = 0; i < AccentTheme.NAMES.length; i++) assertEquals(i, AccentTheme.presetFor(AccentTheme.NAMES[i]));
    }

    @Test
    public void ownColourTakesTheClosestPreset() {
        assertEquals(2, AccentTheme.presetFor("#0066ff"));   // a blue: sky
        assertEquals(1, AccentTheme.presetFor("#22cc55"));   // a green: lime
        assertEquals(0, AccentTheme.presetFor("#B0F040"));   // a light lime: the brand's green
        assertEquals(8, AccentTheme.presetFor("#FFE000"));   // a yellow: gold, case does not matter
    }

    @Test
    public void theBrandGreenComesFirst() {
        assertEquals("brand", AccentTheme.NAMES[0]);
        assertEquals(0xa3e635, AccentTheme.COLORS[0]);
        assertEquals("lime", AccentTheme.NAMES[1]);
    }

    @Test
    public void anythingElseIsNoAccent() {
        assertEquals(-1, AccentTheme.presetFor(null));
        assertEquals(-1, AccentTheme.presetFor("#abc"));
        assertEquals(-1, AccentTheme.presetFor("url(x)"));
    }
}
