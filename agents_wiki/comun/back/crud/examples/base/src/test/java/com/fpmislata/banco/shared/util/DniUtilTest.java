package com.fpmislata.banco.shared.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DniUtilTest {

    @Test
    void dniConLetraCorrectaEsValido() {
        assertTrue(DniUtil.isValid("34567890V"));
        assertTrue(DniUtil.isValid("12345678Z"));
    }

    @Test
    void dniConLetraIncorrectaOMalFormadoNoEsValido() {
        assertFalse(DniUtil.isValid("34567890A"));
        assertFalse(DniUtil.isValid("3456789V"));
        assertFalse(DniUtil.isValid(null));
    }

}
