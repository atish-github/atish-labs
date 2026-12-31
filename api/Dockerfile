# Build stage: the JDK and source never reach the final image
FROM eclipse-temurin:25-jdk AS build
WORKDIR /src
# Dependencies are downloaded again only when the pom changes
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN ./mvnw -B -q dependency:go-offline
COPY src src
RUN ./mvnw -B -q package -DskipTests && cp target/*.jar app.jar \
 && java -Djarmode=tools -jar app.jar extract --layers --destination out

# Run stage: smaller image, non-root user
FROM eclipse-temurin:25-jre
WORKDIR /app
RUN useradd --system app
USER app
# Least-changed layers first, so rebuilds and pulls are fast
COPY --from=build /src/out/dependencies/ ./
COPY --from=build /src/out/spring-boot-loader/ ./
COPY --from=build /src/out/snapshot-dependencies/ ./
COPY --from=build /src/out/application/ ./
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=50", "-XX:+UseSerialGC", "-jar", "app.jar"]
