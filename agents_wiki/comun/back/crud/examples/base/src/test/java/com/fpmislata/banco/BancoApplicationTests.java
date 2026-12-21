package com.fpmislata.banco;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class BancoApplicationTests {

    @Test
    void losModulosRespetanSusLimites() {
        ApplicationModules.of(BancoApplication.class).verify();
    }

}
