plugins {
	java
	id("org.springframework.boot") version "4.1.2"
	id("io.spring.dependency-management") version "1.1.7"
	id("org.openapi.generator") version "7.28.0"
}

group = "ru.aptechka"
version = "0.0.1-SNAPSHOT"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(27)
	}
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-actuator")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa")
	implementation("org.springframework.boot:spring-boot-starter-liquibase")
	implementation("org.springframework.boot:spring-boot-starter-restclient")
	implementation("org.springframework.boot:spring-boot-starter-security")
	implementation("org.springframework.boot:spring-boot-starter-validation")
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
	runtimeOnly("org.postgresql:postgresql")
	testImplementation("org.springframework.boot:spring-boot-starter-data-jpa-test")
	testImplementation("org.springframework.boot:spring-boot-starter-restclient-test")
	testImplementation("org.springframework.boot:spring-boot-starter-security-test")
	testImplementation("org.springframework.boot:spring-boot-starter-validation-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
	testRuntimeOnly("com.h2database:h2")
	testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

val apiSpec = layout.projectDirectory.file("src/main/resources/openapi/aptechka.yaml")
val generatedApi = layout.buildDirectory.dir("generated/openapi")

openApiValidate {
	inputSpec.set(apiSpec.asFile.path)
}

openApiGenerate {
	generatorName.set("spring")
	inputSpec.set(apiSpec.asFile.path)
	outputDir.set(generatedApi)
	cleanupOutput.set(true)
	apiPackage.set("ru.aptechka.backend.api")
	globalProperties.set(mapOf("apis" to "", "apiDocs" to "false", "apiTests" to "false"))
	configOptions.set(mapOf(
		"interfaceOnly" to "true",
		"skipDefaultInterface" to "true",
		"useTags" to "true",
		"useSpringBoot4" to "true",
		"useJackson3" to "true",
		"useSpringBuiltInValidation" to "true",
		"useResponseEntity" to "false",
		"openApiNullable" to "false",
		"documentationProvider" to "none",
		"annotationLibrary" to "none",
		"sortParamsByRequiredFlag" to "false",
	))
	typeMappings.set(mapOf("DateTime" to "Instant"))
	importMappings.set(mapOf("Instant" to "java.time.Instant"))
	// Keep the existing Jackson and Bean Validation contracts on wire records.
	schemaMappings.set(mapOf(
		"StockInput" to "tracking.TrackingService.StockInput",
		"MessageInput" to "tracking.TrackingService.MessageInput",
		"StockLot" to "tracking.TrackingService.StockLot",
		"CareMessage" to "tracking.TrackingService.CareMessage",
		"Acceptance" to "tracking.TrackingController.Acceptance",
		"AddMemberRequest" to "care.PatientController.AddMemberRequest",
		"CourseRequest" to "course.CourseController.CourseRequest",
		"CourseView" to "course.CourseService.CourseView",
		"CreatePatientRequest" to "care.PatientController.CreatePatientRequest",
		"DayView" to "tracking.TrackingService.DayView",
		"DoseView" to "course.ScheduleService.DoseView",
		"HelpRequestBody" to "health.HealthController.HelpRequestBody",
		"HelpView" to "health.HealthService.HelpView",
		"Invitation" to "tracking.TrackingAccess.Invitation",
		"InviteInput" to "tracking.TrackingAccess.InviteInput",
		"InviteResult" to "tracking.TrackingAccess.InviteResult",
		"MarkRequest" to "course.CourseController.MarkRequest",
		"MeView" to "account.AuthController.MeView",
		"MemberView" to "care.CareService.MemberView",
		"Notice" to "tracking.TrackingState.Notice",
		"OccurrenceInput" to "tracking.TrackingService.OccurrenceInput",
		"OccurrenceView" to "tracking.TrackingService.OccurrenceView",
		"PatientView" to "care.CareService.PatientView",
		"PlanInput" to "tracking.TrackingService.PlanInput",
		"Preview" to "tracking.TrackingService.Preview",
		"Profile" to "tracking.TrackingAccess.Profile",
		"ProfileInput" to "tracking.TrackingAccess.ProfileInput",
		"ReadInput" to "tracking.TrackingService.ReadInput",
		"ReadingRequest" to "health.HealthController.ReadingRequest",
		"ReadingView" to "health.HealthService.ReadingView",
		"RegisterRequest" to "account.AuthController.RegisterRequest",
		"Result" to "tracking.TrackingService.Result",
		"ScanRequest" to "stock.StockController.ScanRequest",
		"ScanResult" to "stock.StockService.ScanResult",
		"ShoppingItem" to "course.ShoppingService.ShoppingItem",
		"Signal" to "signal.SignalService.Signal",
		"StockRequest" to "stock.StockController.StockRequest",
		"StockView" to "stock.StockService.StockView",
		"Summary" to "signal.SignalService.Summary",
		"ThresholdRequest" to "health.HealthController.ThresholdRequest",
		"ThresholdView" to "health.HealthService.ThresholdView",
		"UpdateMemberRequest" to "care.PatientController.UpdateMemberRequest",
		"UpdatePatientRequest" to "care.PatientController.UpdatePatientRequest",
		"UserView" to "account.AuthController.UserView",
		"Version" to "tracking.TrackingState.Version",
		"VitalType" to "health.VitalType",
	).mapValues { (_, type) -> "ru.aptechka.backend.$type" } +
		("ProblemDetail" to "org.springframework.http.ProblemDetail"))
}

sourceSets.main {
	java.srcDir(generatedApi.map { it.dir("src/main/java") })
}

tasks.compileJava {
	dependsOn(tasks.openApiGenerate)
}

tasks.withType<Test> {
	useJUnitPlatform()
}
