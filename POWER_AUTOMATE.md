# Power Automate setup (one time, ~10 minutes)

Turns `[TODO] …` emails into tasks and `[IDEA] …` emails into ideas in Microsoft To Do.

## 0. In Microsoft To Do
Create a list called **Ideas** (tasks go to the built-in **Tasks** list).

## 1. Create the flow
1. Go to **make.powerautomate.com** (Leighton login) → **Create** → **Automated cloud flow**.
2. Name: `Command Center → To Do`. Trigger: **When a new email arrives (V3)** (Office 365 Outlook) → **Create**.
3. In the trigger, open **Show all** and set:
   - **Folder:** Inbox
   - **From:** your own address(es), separated by `;` — your work address, plus your personal one if your phone sends from it.
     *This is the security lock: nobody else can create tasks.*
   - **Subject Filter:** `]` (cheap pre-filter; the conditions below do the real check)

## 2. Convert the body to plain text
**+ New step** → **Html to text** (Content Conversion) → Content: *Body* (from the trigger).

## 3. Task branch
**+ New step** → **Condition**: *Subject* · **starts with** · `[TODO]`
- **If yes** → **Add a to-do (V3)** (Microsoft To Do (Business)):
  - To-do List: **Tasks**
  - Title — *Expression* tab: `trim(substring(triggerOutputs()?['body/subject'], 6))`
  - Body Content: *The plain text content* (from Html to text)
- **If no** → add a second **Condition**: *Subject* · **starts with** · `[IDEA]`
  - **If yes** → **Add a to-do (V3)**: To-do List **Ideas**, same Title expression, same body.

## 4. Optional: keep the inbox clean
After each Add a to-do: **Move email (V2)** → Message Id: *Message Id* → Folder: a new folder `Captured`.

## 5. Test
Save. In the app: type `test task`, tap **Send as task**, send it in Outlook. Within ~1 minute it should appear in To Do → Tasks.
If not: Power Automate → My flows → the flow → **Run history** shows which step failed.

## Phone tip
The first time you tap Send, Android asks which app to use: choose **Outlook** → **Always**.
