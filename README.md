# Nexus Platform – Project Implementation

## Project Overview

Nexus is a web platform designed to connect **investors and entrepreneurs** in a collaborative environment. The platform provides tools for **meeting scheduling, video communication, document management, payments simulation, and secure access control**.

This project focuses on building the **frontend architecture and UI workflows** for these features using modern web technologies.

---

# Project Architecture

The application follows a **component-based architecture** with modular sections.

### Main Components

* **Dashboard** – Central hub displaying meetings, wallet balance, and activity.
* **Calendar Module** – Meeting scheduling and availability management.
* **Video Call Section** – UI for real-time communication.
* **Document Chamber** – Deal document upload, review, and signature.
* **Payment Section** – Mock wallet and transaction simulation.
* **Security Layer** – Login authentication, password strength, and role-based UI.

---

# Technology Stack

| Technology                    | Purpose                                 |
| ----------------------------- | --------------------------------------- |
| React.js                      | Frontend framework                      |
| Next.js                       | Routing and optimized React environment |
| Tailwind CSS / CSS Modules    | UI styling                              |
| FullCalendar / React-Calendar | Scheduling interface                    |
| WebRTC                        | Video calling interface                 |
| Signature Pad                 | E-signature mockup                      |
| Vercel                        | Deployment                              |
| GitHub                        | Version control                         |

---

# Week 1 – Scheduling & Setup

## Milestone 1: Setup & Familiarization

### Tasks Completed

* Forked and cloned the **Nexus repository**.
* Installed project dependencies and ran the project locally.
* Explored and documented the **component structure and architecture**.
* Established a **consistent UI theme**.

### UI Theme Setup

The UI theme includes:

* **Primary colors**
* **Typography standards**
* **Responsive grid layout**

### Example Theme Configuration

* Primary Color: `#4F46E5`
* Secondary Color: `#6366F1`
* Font: `Inter`
* Layout: Responsive Flex/Grid

---

## Milestone 2: Meeting Scheduling Calendar

A calendar interface was integrated to allow users to **manage meetings and availability**.

### Features Implemented

#### Availability Slots

Users can:

* Add available time slots
* Modify existing slots
* Delete unavailable times

#### Meeting Requests

Users can:

* Send meeting requests
* Accept meeting requests
* Decline meeting requests

#### Dashboard Integration

Confirmed meetings appear in the **user dashboard**.

### Calendar Tools Used

* FullCalendar / React-Calendar

### Deliverables

* GitHub repository with working calendar
* Vercel deployed application

---

# Week 2 – Video Calling & Document Chamber

## Milestone 3: Video Calling Section

A video communication interface was designed using **WebRTC concepts**.

### Features

#### Start / End Call

Users can initiate or terminate calls.

#### Media Controls

* Toggle video on/off
* Toggle audio on/off

#### Screen Sharing (Optional)

If supported by browser, users can share their screen.

### UI Components

* Video window layout
* Call control buttons
* Status indicator

---

## Milestone 4: Document Processing Chamber

The **Document Chamber** allows users to manage deal documents.

### Features

#### Document Upload

Users can upload:

* PDFs
* DOC files

#### Document Preview

Uploaded documents can be previewed directly.

#### E-Signature Mockup

Users can sign documents using a **signature pad**.

#### Document Status Labels

Documents display current status:

* Draft
* In Review
* Signed

### Deliverables

* GitHub repository with document chamber implementation
* Updated Vercel deployment

---

# Week 3 – Payments, Security & Final Polish

## Milestone 5: Payment Section

A mock payment system inspired by **Stripe/PayPal UI** was added.

### Features

#### Wallet Balance

Users can see their current wallet balance on the dashboard.

#### Transactions

Supported simulated transactions:

* Deposit
* Withdraw
* Transfer

#### Transaction History

A table displays:

| Field    | Description            |
| -------- | ---------------------- |
| Amount   | Transaction value      |
| Sender   | Who sent the funds     |
| Receiver | Who received the funds |
| Status   | Pending / Completed    |

#### Funding Deal Flow

Simulated investment flow:
Investor → Entrepreneur

---

## Milestone 6: Security & Access Control

Security features were added to improve user authentication.

### Password Strength Meter

Displays password strength levels:

* Weak
* Medium
* Strong

### Multi-Step Login (2FA Mockup)

Login process includes:

1. Email & password
2. OTP verification input

### Role-Based UI

Two types of dashboards:

#### Investor Dashboard

* Investment deals
* Funding interface
* Transaction history

#### Entrepreneur Dashboard

* Project listings
* Funding requests
* Document management

---

## Milestone 7: Integration & Demo Preparation

All modules were integrated into the main application.

### Integration Tasks

* Connected all modules to the **main navigation menu**
* Linked dashboards with feature sections

---

# How to Run the Project Locally

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/nexus-project.git
```

### 2. Navigate to Project Folder

```bash
cd nexus-project
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run Development Server

```bash
npm run dev
```

### 5. Open in Browser

```
http://localhost:3000
```
