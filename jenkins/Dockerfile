# Jenkins with the Docker command-line tools and the plugins this project needs.
FROM docker:29.10.2-cli AS docker-cli

FROM jenkins/jenkins:2.580.3-lts-jdk21

# The pipeline runs "docker compose", so copy in the official Docker tools.
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins /usr/local/libexec/docker/cli-plugins

COPY --chown=jenkins:jenkins plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

COPY --chown=jenkins:jenkins jenkins.yaml /usr/share/jenkins/jenkins.yaml
ENV CASC_JENKINS_CONFIG=/usr/share/jenkins/jenkins.yaml
# The settings file replaces the first-run wizard.
ENV JAVA_OPTS=-Djenkins.install.runSetupWizard=false
