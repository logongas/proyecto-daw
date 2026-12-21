package com.fpmislata.banco;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

/**
 * Tabla «Quién importa de quién» de la arquitectura del back, dentro de cada módulo (paquete internal).
 * Las reglas entre módulos las comprueba Spring Modulith en {@link BancoApplicationTests}.
 */
@AnalyzeClasses(packages = "com.fpmislata.banco", importOptions = ImportOption.DoNotIncludeTests.class)
class ArquitecturaTest {

    private static final String CONTROLLER = "..internal.controller..";
    private static final String USECASE = "..internal.usecase..";
    private static final String APPLICATION = "..internal.application..";
    private static final String DOMAIN = "..internal.domain..";
    private static final String PERSISTENCE = "..internal.persistence..";

    private static final String SERVICE = "..internal.domain.service..";
    private static final String MODEL = "..internal.domain.model..";

    /** Tecnología de entrada y de salida que el negocio no puede conocer. */
    private static final String[] TECNOLOGIA = {
            "org.springframework.web..", "org.springframework.http..", "org.springframework.jdbc..",
            "org.springframework.amqp..", "org.springframework.transaction..", "jakarta.validation..",
            "jakarta.persistence.."
    };

    @ArchTest
    static final ArchRule controllerSoloImportaUseCaseYModelo = noClasses().that().resideInAPackage(CONTROLLER)
            .should().dependOnClassesThat().resideInAnyPackage(SERVICE, "..internal.domain.repository..",
                    "..internal.domain.client..", "..internal.domain.sender..", PERSISTENCE, APPLICATION)
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule useCaseNoImportaLoQueNoDebe = noClasses().that().resideInAPackage(USECASE)
            .should().dependOnClassesThat().resideInAnyPackage(CONTROLLER, PERSISTENCE, APPLICATION,
                    "..internal.domain.repository..", "..internal.domain.client..", "..internal.domain.sender..",
                    "org.springframework.web..", "org.springframework.http..", "org.springframework.jdbc..",
                    "org.springframework.amqp..", "jakarta.validation..", "jakarta.persistence..")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule unCasoDeUsoNoLlamaAOtroCasoDeUso = noClasses().that().resideInAPackage(USECASE)
            .should().dependOnClassesThat().haveSimpleNameEndingWith("UseCase")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule applicationSoloImportaServiciosYModelo = noClasses().that().resideInAPackage(APPLICATION)
            .should().dependOnClassesThat().resideInAnyPackage(CONTROLLER, USECASE, PERSISTENCE,
                    "..internal.domain.repository..", "..internal.domain.client..", "..internal.domain.sender..")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule domainNoSabeDeNadieDeFuera = noClasses().that().resideInAPackage(DOMAIN)
            .should().dependOnClassesThat().resideInAnyPackage(CONTROLLER, USECASE, APPLICATION, PERSISTENCE)
            .orShould().dependOnClassesThat().resideInAnyPackage(TECNOLOGIA)
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule persistenceSoloImportaDomain = noClasses().that().resideInAPackage(PERSISTENCE)
            .should().dependOnClassesThat().resideInAnyPackage(CONTROLLER, USECASE, APPLICATION)
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule soloUseCaseYApplicationConocenLaApiPublicaDeUnModulo = noClasses()
            .that().resideInAnyPackage(CONTROLLER, DOMAIN, PERSISTENCE)
            .should().dependOnClassesThat().haveSimpleNameEndingWith("Module")
            .allowEmptyShould(true);

    @ArchTest
    static final ArchRule sharedNoImportaModulosDeNegocio = noClasses().that().resideInAPackage("com.fpmislata.banco.shared..")
            .should().dependOnClassesThat().resideInAPackage("..internal..")
            .allowEmptyShould(true);

}
