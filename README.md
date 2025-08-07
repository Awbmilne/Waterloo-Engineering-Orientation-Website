# ARCHIVE NOTE

This is a snapshot of an active codebase. This project was started in 2022 as a replacement for the University of Waterloo's Engineering Orientation Website. The website was created from the ground up using React and express. It is architected to be deployable locally as a development instance using docker, privately as a staging instance through CI/CD, and publically as a production instance through CI/CD. *It is also desktop and mobile friendly!*

The website utilizes a database and SSO from the University of Waterloo to provide unique information to each of the Orientation leader (Colour team info, orientation team emergency contacts, leader list, first year list, etc.) and First Year students (Colour team info, limited leader info, university emergency contacts, etc. ). The goal was to replace the existing functionality of the existing PHP based website while enabling future expansion of functionality.

The primary reason for replacement was the inability to deploy and update the existing website. PHP being an uncommon web development language made it hard to hand the website over year-after-year and led to massive debt and security issues. There was 3 times as much dead code as live, and nearly zero documentation. On top of that, the infrastructure stack had collapsed and nobody knew where or how it was running. It all needed a fresh start.

The majority of the work was completed over 6 months in the fall/summer of 2022. At least 200 hours was contributed to project, with project 100+ more contributed after the first release to improve documentation, code structure, infrastructure, and future-proofing. ***💥 98% of this project was created by myself! 💥***

While all significant secretes and sensitive student information are managed through CI/CD and proper authority control, some less sensitive information like contributer names, contributer emails, and development certifications are removed to further lower the security risk and maintain privacy. The codebase is redacted and squashed to remove the data but maintain the meat & potatoes.

The active website should be viewable at this address: __**https://engorientation.uwaterloo.ca**__

# Engineering Orientation Website
- [ARCHIVE NOTE](#archive-note)
- [Engineering Orientation Website](#engineering-orientation-website)
  - [Overview](#overview)
  - [Website Structure](#website-structure)
  - [Control Flow](#control-flow)
    - [Main Page](#main-page)
    - [Profile Page](#profile-page)
    - [QR Code Scan](#qr-code-scan)
  - [Development](#development)
    - [Getting Started Developing](#getting-started-developing)
      - [Step 1: Dependancies](#step-1-dependancies)
      - [Step 2: Cloning the Repository](#step-2-cloning-the-repository)
      - [Step 3: Installing Recommended VsCode Extensions](#step-3-installing-recommended-vscode-extensions)
      - [Step 4: Run the App in Debug Mode](#step-4-run-the-app-in-debug-mode)
      - [Additional Info:](#additional-info)
  - [Deployment](#deployment)
  - [Development Considerations](#development-considerations)
  - [Suggested Improvements](#suggested-improvements)
  - [History of Website Managers](#history-of-website-managers)

## Overview
This is the Engineering Orientation Website, Welcome!
The repository, along with the GitLab CI/CD configuration contains all the code and configuration for the website. The website is hosted on the UW Eng Computing servers, and is accessible at [engorientation.uwaterloo.ca](https://engorientation.uwaterloo.ca).

This repository is configured to reduce the amount of manual work required to deploy the website, both locally on the developer's system and to the [staging](https://dev.engorientation.uwaterloo.ca) and [production](https://engorientation.uwaterloo.ca) site. The goal is to minimize the onboarding time for getting new developers working. Refer to the [development](#development) section below for more information.

## Website Structure
The Engineering Orientation website is developed as a single-repo full stack application. It consists mainly of 2 components:
| Component | Location             | Purpose                                                                  |
| --------- | -------------------- | ------------------------------------------------------------------------ |
| React.js  | [./client](./client) | Front-End Client Application, This is what the user sees in the browser. |
| Node.js   | [./server](./server) | Backend API. Provided endpoints for collecting data from Database        |

For development, there are 3 other components used to simulate the infrastructure provided by UW Eng Computing:
| Component | Location                                                  | Purpose                                                                   |
| --------- | --------------------------------------------------------- | ------------------------------------------------------------------------- |
| Nginx     | [./nginx](./nginx)                                        | Provides Reverse Proxy for directing Client/API requests and provides TLS |
| MySQL     | [./database](./database)                                  | Database for student, colour team, and qrcode information                 |
| Adminer   | N/A: Config in [docker-compose.yml](./docker-compose.yml) | A simple PHP based MySQL database management tool                         |

For the staging and production website, the Nginx reverse proxy is replaced by eng computing's Apache reverse proxy. It handles TLS and directing requests by domain name. The MySQL database is replaced by eng computing's MySQL database. The Adminer tool does not exist for staging or production. You should use a desktop MySQL client to connect to those databases.

## Control Flow
These diagrams provide a great overview of what is happening under the hood when rendering a few example pages on the website.
Other pages are rendered similarly based on authentication and API requirements.

### Main Page
*Image replacing rendered Plantuml for Github*
![alt text](./assets/diagrams/plantuml1.png)

<details>

<summary> Original PlantUML </summary>

```plantuml
' Color theme
skinparam sequenceMessageAlign reverseDirection

' Entities
Actor "User" as user
Participant "Browser" as browser
Entity "Nginx" as nginx
Entity "Client" as client
Entity "API" as api
Database "Database" as db
Control "UW ADFS" as adfs

' FRONT PAGE
user -> browser: Navigate to engorientation.uwaterloo.ca
activate browser
browser -> nginx: get https://engorientation.uwaterloo.ca/
activate browser
activate nginx
hnote over nginx: Forward /* to Client
nginx -> client: get engorientation.uwaterloo.ca/
activate nginx
activate client
nginx <-- client: HTTP 200: <Client Code: /index>
deactivate nginx
deactivate client
browser <-- nginx: HTTP 200: <Client Code: /index>
deactivate nginx
deactivate browser
user <-- browser: Render /index
deactivate browser
```

</details>


### Profile Page
*Image replacing rendered Plantuml for Github*
![alt text](./assets/diagrams/plantuml2.png)

<details>

<summary> Original PlantUML </summary>

```plantuml
skinparam sequenceMessageAlign reverseDirection

' Entities
Actor "User" as user
Participant "Browser" as browser
Entity "Nginx" as nginx
Entity "Client" as client
Entity "API" as api
Database "Database" as db
Control "UW ADFS" as adfs

' PROFILE PAGE
user -> browser: Navigate to engorientation.uwaterloo.ca/profile
activate browser
' Fetch client application
browser -> nginx: get engorientation.uwaterloo.ca/profile
activate nginx
hnote over nginx: Forward /* to Client
nginx -> client: get engorientation.uwaterloo.ca/profile
activate client
nginx <-- client: HTTP 200: <Client Code: /profile>
deactivate client
browser <-- nginx: HTTPs 200: <Client Code: /profile>
deactivate nginx

' Authentication
alt No Token
  ' get /login, return redirect 
  browser -> nginx : get engorientation.uwaterloo.ca/login
  activate nginx
  hnote over nginx: Forward /login/* to API
  nginx -> api : get engorientation.uwaterloo.ca/login
  hnote over api: Store target page in [foc-return] cookie
  api --> nginx : HTTP 302: <ADFS App Info>
  nginx --> browser : HTTPS 302: <ADFS App Info>
  deactivate nginx

  ' get adfs, redirect to /login/callback
  browser -> adfs : get https://adfs.uwaterloo.ca/adfs?<ADFS App Info>
  activate browser
  activate adfs
  browser <-- adfs: HTTPS 200: <Login Page>
  browser -> adfs: post https://adfs.uwaterloo.ca/adfs?<User Cred.>
  browser <-- adfs: HTTPS 302: <Client Temp Cred.>
  deactivate adfs
  deactivate browser

  ' post /login/callback, receive token 
  browser -> nginx : post engorientation.uwaterloo.ca/login/callback?<Client Temp Cred.>
  activate nginx
  hnote over nginx: Forward /login/* to API
  nginx -> api : post engorientation.uwaterloo.ca/login/callback?<Client Temp Cred.>
  activate api
  hnote over api: Store User Data in [uw-eng-orientation-user] Cookie
  hnote over api: Store JTW Token in [uw-eng-orientation-auth] Cookie
  hnote over api: Recall target page from [foc-return] cookie
  api --> nginx : HTTP 302: /profile
  deactivate api
  nginx --> browser : HTTPS 302: /profile
  deactivate nginx
' Token acquisition
else Token
  alt Token Invalid
    browser -> nginx: get engorientation.uwaterloo.ca/api/user-info
    activate nginx
    hnote over nginx: Forward /api/* to API
    nginx -> api: get engorientation.uwaterloo.ca/user-info
    activate api
    hnote over api: Check [uw-eng-orientation-auth] Cookie -> Invalid
    hnote over api: Remove [uw-eng-orientation-auth] Cookie
    nginx <-- api: HTTP 403: Permission Denied
    deactivate api
    browser <-- nginx: HTTPS 403: Permission Denied
    deactivate nginx
    browser -> browser: Reload /profile (GOTO top)
  else Token Valid
    browser -> nginx: get engorientation.uwaterloo.ca/api/user-info
    activate nginx
    hnote over nginx: Forward /api/* to API
    nginx -> api: get engorientation.uwaterloo.ca/user-info
    activate api
    hnote over api: Check [uw-eng-orientation-auth] Cookie -> Valid
    api -> db: query <UserQuery>
    activate db
    api <-- db: reply <UserData>
    deactivate db
    nginx <-- api: HTTP 200: <UserData>
    deactivate api
    browser <-- nginx: HTTPS 200: <UserData>
    deactivate nginx
    hnote over browser: Repeat for /api/team-list, /api/director-list, /api/fy-list
  end
end
|||
user <-- browser: Render /profile
```

</details>

### QR Code Scan
*Image replacing rendered Plantuml for Github*
![alt text](./assets/diagrams/plantuml3.png)

<details>

<summary> Original PlantUML </summary>

```plantuml
skinparam sequenceMessageAlign reverseDirection

' Entities
Actor "User" as user
Participant "Browser" as browser
Entity "Nginx" as nginx
Entity "Client" as client
Entity "API" as api
Database "Database" as db
Control "UW ADFS" as adfs

' QR SCAN PAGE
user -> browser: Navigate to engorientation.uwaterloo.ca/qr/<code>
activate browser
' Fetch client application
browser -> nginx: get engorientation.uwaterloo.ca/qr/<code>
activate nginx
hnote over nginx: Forward /* to Client
nginx -> client: get engorientation.uwaterloo.ca/qr/<code>
activate client
nginx <-- client: HTTP 200: <Client Code: /qr>
deactivate client
browser <-- nginx: HTTPS 200: <Client Code: /qr>
deactivate nginx

' Authentication
alt No Token
  ' get /login, return redirect 
  browser -> nginx : get engorientation.uwaterloo.ca/login
  activate nginx
  hnote over nginx: Forward /login/* to API
  nginx -> api : get engorientation.uwaterloo.ca/login
  hnote over api: Store target page in [foc-return] cookie
  api --> nginx : HTTP 302: <ADFS App Info>
  nginx --> browser : HTTPS 302: <ADFS App Info>
  deactivate nginx

  ' get adfs, redirect to /login/callback
  browser -> adfs : get https://adfs.uwaterloo.ca/adfs?<ADFS App Info>
  activate browser
  activate adfs
  browser <-- adfs: HTTPS 200: <Login Page>
  browser -> adfs: post https://adfs.uwaterloo.ca/adfs?<User Cred.>
  browser <-- adfs: HTTPS 302: <Client Temp Cred.>
  deactivate adfs
  deactivate browser

  ' post /login/callback, receive token 
  browser -> nginx : post engorientation.uwaterloo.ca/login/callback?<Client Temp Cred.>
  activate nginx
  hnote over nginx: Forward /login/* to API
  nginx -> api : post engorientation.uwaterloo.ca/login/callback?<Client Temp Cred.>
  activate api
  hnote over api: Store User Data in [uw-eng-orientation-user] Cookie
  hnote over api: Store JTW Token in [uw-eng-orientation-auth] Cookie
  hnote over api: Recall target page from [foc-return] cookie
  api --> nginx : HTTP 302: /qr/<code>
  deactivate api
  nginx --> browser : HTTPS 302: /qr/<code>
  deactivate nginx
' Token acquisition
else Token
  alt Token Invalid
    browser -> nginx: get engorientation.uwaterloo.ca/api/scan-qr/<code>
    activate nginx
    hnote over nginx: Forward /api/* to API
    nginx -> api: get engorientation.uwaterloo.ca/api/scan-qr/<code>
    activate api
    hnote over api: Check [uw-eng-orientation-auth] Cookie -> Invalid
    hnote over api: Remove [uw-eng-orientation-auth] Cookie
    nginx <-- api: HTTP 403: Permission Denied
    deactivate api
    browser <-- nginx: HTTP 403: Permission Denied
    deactivate nginx
    browser -> browser: Reload /qr/<code> (GOTO top)
  else Token Valid
    browser -> nginx: get engorientation.uwaterloo.ca/api/scan-qr/<code>
    activate nginx
    hnote over nginx: Forward /api/* to API
    nginx -> api: get engorientation.uwaterloo.ca/api/scan-qr/<code>
    activate api
    hnote over api: Check [uw-eng-orientation-auth] Cookie -> Valid
    api -> db: query <List Codes>
    activate db
    api <-- db: reply <Codes>
    deactivate db
    hnote over api: Validate code against database data
    alt Code Valid
      api -> db: query <Add Code>
      activate db
      api <-- db: reply <Success>
      deactivate db
      nginx <-- api: HTTP 200: <Success>
      browser <-- nginx: HTTPS 200: <Success>
    else Code Invalid
      nginx <-- api: HTTP 400: <Error Msg>
      deactivate api
      browser <-- nginx: HTTPS 400: <Error Msg>
      deactivate nginx
    end
  end
end
|||
user <-- browser: Render /qr/<code>
```

</details>

## Development
The hosting requirements of this webpage are quite complicated. The client application relys heavily on: backend api, database, and the universities ADFS authentications service. The API and database can be easily simulated using local services, but the ADFS service adopted by the university is not easily replicated on local systems. Fortunately, the university provides a staging version of the ADFS service that has more flexibility in configuration. Namely, despite requiring an HTTPS connection and signed TLS certificate, it allows us to configure the callback address to be localhost!

The result of these requirements has led us to use a set of docker containers, managed under docker compose, to host the client and api applications with the necessary supporting services.

### Getting Started Developing

#### Step 1: Dependancies

To get started, you need a few things installed on your device (recommended to install in order):
- **Firefox** - [Install](https://www.mozilla.org/en-CA/firefox/new/)
- **Git** - [Install](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git)
- **VsCode Code Editor** - [Windows](https://code.visualstudio.com/docs/setup/windows), [MacOS](https://code.visualstudio.com/docs/setup/mac), [Linux](https://code.visualstudio.com/docs/setup/linux) \
  _(Note: You could use an alternate editor, but the pre-made debug and development scripts are written specifically for VsCode)_
- [_Windows Only_] **Windows Subsystem for Linux, WSL**
  ```bash
  # Search for "PowerShell" in windows menu, right click,  and select "Run as Administrator
  # ↓↓↓ Run this command in Powershell

  > wsl --install
  ```
- **Docker Desktop** - [Windows](https://docs.docker.com/desktop/install/windows-install/), [MacOS](https://docs.docker.com/desktop/install/mac-install/), [Linux](https://docs.docker.com/desktop/install/linux-install/)

#### Step 2: Cloning the Repository
This repository is heavily dependent on docker containers for running and debugging, as such, optimizing for the performance of the containers is crucial. For MacOS and Linux, there are no major implications for this. For Windows, this means that the repository should be cloned and managed under WSL.

MacOS and Linux:
1. Open your favourite terminal
2. Clone the repository into the directory of your choice:
   ```bash
   > cd [whatever folder you want the code in]
   > git clone https://gitlab.com/eng-frosh-website/eng-orientation-website.git
   ```
3. Open it with VsCode

Windows:
1. Open the terminal of your choice (CMD or Powershell)
2. Open up WSL:
   ```cmd
   > wsl
   ```
3. If you don't have one already, create an SSH key:
   ```cmd
   > ssh-keygen -t ed25519
   ```
   You should get a few requests for file locations, passphrase, etc. You can just press enter to use the default values. The final exchange should look like this:
   ```
   > ssh-keygen -t ed25519
   Generating public/private ed25519 key pair.
   Enter file in which to save the key (/home/user/.ssh/ id_ed25519):
   Enter passphrase (empty for no passphrase):
   Enter same passphrase again:
   Your identification has been saved in /home/user/.ssh/ id_ed25519.
   Your public key has been saved in /home/user/.ssh/id_ed25519. pub.      <--- This line
   The key fingerprint is:
   SHA256:FHsTyFHNmvNpw4o7+rp+M1yqMyBF8vXSBRkZtkQ0RKY
   The key's randomart image is:
   +--[ED25519 256]--+
   |       */Xoo     |
   |  . . .===..o    |
   |   + .Eo+.oo     |
   |    o ..o.+.     |
   |   .   .S  + .   |
   |  . .     . *    |
   |   . . . + o .   |
   |      o O .      |
   |     .*Xo=       |
   +----[SHA256]-----+
   ```
   The important part of this output is the location of the public key. We must add this public key to our Gitlab account.  
   Use this command to show the public key:
   ```bash
   # Use the path pointed out above
   > cat /home/user/.ssh/id_ed25519

   # Should get an output like this
   ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIJCN7kG6+UsEWoxI1YWrfUO/CdVUSdT3G05lfk4bIcd4 [Some string]
   ```
4. Add the Public key from WSL to Gitlab:  
   1. Open up your Gitlab Settings Panel
      ![Nagivate to Gitlab Preferences](/docs/images/gitlab-preferences-nav.png)
   2. Under "SSH Keys" click "Add new Key"
      ![Nagivate to Add SSH Key](/docs/images/gitlab-add-ssh-nav.png)
   3. Add the Public Key and a name for it in Gitlab
      ![Add SSH Key Dialog](/docs/images/gitlab-add-key-dialog.png)
5. Clone the repository into WSL
   ```bash
   # Move into the directory where you want your code to be
   > cd ~/Code
   # Clone the repository
   > git clone git@gitlab.com:eng-frosh-website/eng-orientation-website.git
   ```
6. Open the repository in VsCode:
   1. Open VsCode
   2. Press `Ctrl + Shift + p` to open the command palette, search for the command `WSL: Connect to WSL`
   3. Once reloaded, press `Ctrl + Shift + p` and search for `File: Open Folder`
   4. Find the cloned repo folder

#### Step 3: Installing Recommended VsCode Extensions

VsCode should automatically open a notification asking if you want to install the recommended repository extensions. These are manually configured in the `.vscode/extensions.json` file. These are selected to be a huge help in developing in this code base and maintaining code readability.

If this dialog does not appear, or you dismissed it, you can open the command palette (`Ctrl + Shift + p`) and search for the `Extensions: Show Recommended Extensions` command to show the recommended extensions.

#### Step 4: Run the App in Debug Mode

For your benefit, a set of debug configurations and build scripts are defined in the `.vscode/launch.json` and `.vscode/tasks.json` files. These allow easy, one-command debugging.

Simply open the debugging tab in VsCode and run the `App + Firefox Debug` configuration. This will run docker compose to start all the necessary containers from `docker-compose.yml` and then open a Firefox browser to the address of the Nginx Reverse proxy handling encrypted connections to the Client app.

The API and Client are run in development mode with file watchers enabled, meaning that whenever you save an edit to the API or Client javascript files, the API or Client (respectively) will automatically reload!

If you stop the debugging for either the Client or API, VsCode will kill the other and take down the docker containers.

#### Additional Info:
The primary address for the development website is [`https://localhost:8443`](https://localhost:8443). That runs the connection through the Nginx reverse proxy which handles directing requests to the API and Client apps. If you want to connect to different services manually, the ports are listed below:

| Port | Service |
| ---- | --- |
| 8080 | Client via Http Nginx reverse proxy (redirects to Https@8443) |
| 8443 | Client via Https Nginx reverse proxy |
| 8081 | Adminer (database viewer/manager) |
| 8082 | Http Client direct |
| 8083 | Http API direct |
| 9906 | MySQL Database direct |

The Adminer database tool is very useful for modifying the database to test various situations on the website rendering. The username and password for the development database are:

| | |
| -------- | - |
| Username | MYSQL_USER |
| Password | MYSQL_PASSWORD |

## Deployment

Deployment to staging and production are handled through Gitlab CI/CD. The CI/CD pipeline includes manually-triggered tasks for getting the system up and running. Refer to the [deployment readme](./DEPLOYMENT.md) for more information.

## Development Considerations

There are a few things that make development in this repository different from most other cases.

1. Generally, ownership and responsibility for the website is handed off EVERY year. This means that there is almost a constant transfer of knowledge. To make that as easy as possible, documentation needs to be robust, easy to find, and easy to update. This README serves to get people started working with the code, but from there, it is important that the code base is easy to navigate and self-documenting. Code should be easy to interpret. Spiderweb dependencies are a huge negative. **Take care of your future website directors!**

2. Security is important. We are all engineering students without a strong background in network security. Best efforts have been made and should continue to be made to keep up with security vulnerabilities and internet security best practices. But... Things slip through the cracks. Past keeping everything up to date, the best thing that can be done to reduce security risks is to minimize the personal information we store in the website and database. The risk of data theft just isn't there if there is no data to steal! **Don't store personal data unless absolutely necessary.**

## Suggested Improvements

1. Auto-reformat the website after EdCom is revealed, until the Sunday morning after Orientation week. This could be a fun way to increase EdCom's appearance. Things like an EdCom graffitied version of the logo, an EdCom logo on the page footer, colour palette change, etc. 
2. Add a "Leaderboard" page to the website, which shows the top 10 students who have scanned the most individual point QR Codes. This would be a fun way to encourage students to scan more QR Codes. Important to ignore points for "group" codes, that were earned by the team and not the individual student, but scanned by a specific student.
3. Improve the start of the Inclusivity and Wellness page. The header could use some work, and the "What is Inclusivity and Wellness" section could be improved. The "What is Inclusivity and Wellness" section could be improved by adding a "Why is Inclusivity and Wellness important" section, and a "How can I be more Inclusive" section.
4. Add a CareBear form and display page for the leaders.
5. Add a "Traditions" information page. Link the "Tool" text class to this info page.

## History of Website Managers
With responsibility handed off every year, it can be useful to be able to contact old website manager to raise any concerns or questions. Please add your information if you are comfortable with directors contacting you in the future:

- 2022 - 2023 | Austin Milne, [awbmilne@gmail.com](mailto:awbmilne@gmail.com) (Original JS website development)
- 2023 - 2024 | [REDACTED] (2024 FOC)
- 2023 - 2024 | [REDACTED] (2025 FOC)
- You ... 😏
