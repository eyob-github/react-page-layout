# Chapter 7 – React State and React Hooks

> Everything that makes a React app feel _alive_ — a counter that counts, a form that types, a cart that fills, a spinner that spins — comes from one idea: **state**. Master this chapter and React stops feeling like magic and starts feeling like a machine you can drive.

---

# Learning Objectives

After finishing this chapter, you should be able to:

**Foundations**

1. Explain in plain English what "state" means in a user interface, and why UI programming is hard without it.
2. Describe the difference between the **DOM-manipulation mindset** (imperative) and the **React mindset** (declarative).
3. Explain the core React equation: `UI = f(state)`.
4. Distinguish clearly between **props** and **state**, and know when to use each.

**useState** 5. Write and read the `useState` syntax without looking it up, and explain _every_ keyword in it. 6. Explain why `useState` returns an **array** and not an object. 7. Explain what actually happens, step by step, when you call a setter function. 8. Explain **why state updates look asynchronous**, what **batching** is, and what a **stale state** bug is. 9. Use the **functional updater form** (`setCount(prev => prev + 1)`) and explain when it is required. 10. Explain **immutability**: why you must never mutate state directly, and how to update objects and arrays correctly. 11. Use **lazy initialization** and explain the performance problem it solves.

**Hooks in general** 12. Define what a Hook is, why Hooks were invented, and what they replaced. 13. State the **Rules of Hooks** and — more importantly — explain the _internal reason_ those rules exist. 14. Explain and use the core Hooks: `useState`, `useEffect`, `useRef`, `useContext`, `useReducer`, `useMemo`, `useCallback`. 15. Explain the **useEffect lifecycle**: mount, dependency change, cleanup, unmount. 16. Explain what the **dependency array** really does and why a wrong dependency array causes bugs. 17. Write your own **custom Hook** and explain why custom Hooks share _logic_, not _state_.

**Professional skill** 18. Describe React's internal **render → reconcile → commit** pipeline. 19. Apply industry best practices for structuring state. 20. Recognize and fix the ten most common beginner state bugs. 21. Answer interview questions on state and Hooks confidently, and _teach_ this chapter to someone else.

---

# Introduction

## What is "state", in ordinary English?

Forget React for a moment. Think about any app you have ever used.

- A YouTube video is either **playing** or **paused**.
- A shopping cart holds **3 items** right now; a second later it holds **4**.
- A login form's password box contains **the letters you have typed so far**.
- A dropdown menu is either **open** or **closed**.

Each of those bold phrases is a _fact that is true right now but may be different one second from now_.

> **Definition (memorize this one):**
> **State is the data that describes what your interface looks like at this exact moment, and that can change over time.**

Data that never changes — the text "Welcome to our store", the company logo — is _not_ state. It is just content. State is specifically the **changing** part.

## WHY does the concept exist? (The problem before React)

To understand why React state exists, you must first feel the pain it removes.

Before React, we built interactive pages with **direct DOM manipulation**. Suppose we want a counter with a button.

```html
<p id="output">0</p>
<button id="btn">Add one</button>

<script>
  let count = 0; // the data
  const output = document.getElementById("output");
  const btn = document.getElementById("btn");

  btn.addEventListener("click", function () {
    count = count + 1; // 1. change the data
    output.textContent = count; // 2. change the screen (manually!)
  });
</script>
```

Look carefully at those two lines inside the click handler. **You had to do two separate jobs:**

1. Update the data (`count = count + 1`)
2. Update the screen (`output.textContent = count`)

This is called **imperative programming**: you give the browser step-by-step commands — _find this element, change this property, add this class, remove that node_.

With one counter, that is fine. Now imagine a real e-commerce page where `count` affects:

- the number badge on the cart icon
- the "Subtotal" line
- the "Free shipping over $50" progress bar
- whether the "Checkout" button is enabled or disabled
- the browser tab title

Now every single place that displays the data must be manually updated every single time the data changes. Miss one, and your app shows **two different truths at the same time** — the cart badge says 3, the subtotal says 2 items. This is the single most common category of bug in traditional front-end code, and it has a name: **the UI has drifted out of sync with the data.**

```
THE OLD WAY (imperative) — you maintain N connections by hand

                 ┌──────────────► cart badge
   data change ──┼──────────────► subtotal text
   (count = 4)   ├──────────────► shipping bar
                 ├──────────────► checkout button
                 └──────────────► tab title

   Forget one arrow  →  screen lies to the user.
```

## WHAT problem does React state solve?

React's founders asked a radical question:

> _What if you never touched the DOM at all? What if you only described what the screen should look like for a given set of data — and let React figure out the DOM updates?_

That is **declarative programming**. You write a description, not instructions.

```
THE REACT WAY (declarative) — you maintain ONE connection

   state change ──► React re-runs your component ──► React updates the DOM for you
   (count = 4)      (your description of the UI)     (all 5 places, automatically)
```

So React state solves exactly this problem:

> **React state keeps your data and your screen permanently in sync, so you never manually update the DOM again.**

The whole framework can be compressed into one equation. Write it on a sticky note:

```
        UI  =  f( state )
        ▲      ▲     ▲
        │      │     └── your data right now
        │      └──────── your component (a function)
        └─────────────── what the user sees
```

Change the state, and React re-runs `f` and repaints the screen. That is _all_ React fundamentally is.

## WHEN do we use state?

Use state when the answer to **all three** of these is "yes":

1. Does this value **change over time**?
2. Does the **user see a difference** on screen when it changes? (or does the component's behaviour depend on it?)
3. Can it **not be calculated** from other data you already have?

Quick judgement practice:

| Value                                  | State? | Why                                              |
| -------------------------------------- | ------ | ------------------------------------------------ |
| Text currently typed into a search box | ✅ Yes | Changes, and is displayed                        |
| Whether a modal is open                | ✅ Yes | Changes, and is displayed                        |
| List of products fetched from an API   | ✅ Yes | Changes when the fetch completes                 |
| The company logo URL                   | ❌ No  | Never changes — just a constant                  |
| `firstName + " " + lastName`           | ❌ No  | **Derived** — calculate it during render         |
| `cart.length`                          | ❌ No  | Derived from the cart state                      |
| A timer ID from `setInterval`          | ❌ No  | Changes, but is **not displayed** → use `useRef` |

That third row is worth burning into memory: **never store something in state that you can calculate.** We will return to this in Best Practices.

## And what is a "Hook"?

A **Hook** is a special JavaScript function, provided by React, whose name starts with `use`, that lets a **function component** "hook into" React's internal features.

Before 2019, only _class components_ could hold state or run side effects. Function components were "dumb" — they could only take props and return HTML. That created a split language where every developer had to learn two mental models. Hooks (React 16.8, February 2019) removed that split: **function components can now do everything**, and classes are effectively legacy.

`useState` is simply the Hook for state. There are others for other superpowers, and you can write your own.

---

# Build the Mental Model

We will build this in **seven layers**. Do not skip. Each layer only assumes the layer above it.

## Layer 1 — A component is just a function that returns UI

```jsx
function Greeting() {
  return <h1>Hello!</h1>;
}
```

That is a valid React component. It is a plain JavaScript function. Its name is capitalized (React's rule: capital letter = component, lowercase = HTML tag). It returns something that _looks_ like HTML but is **JSX**, which is really just a friendlier way to write `React.createElement(...)`. More on that in Internal Working.

**Key idea to install now:** React _calls_ your function. You never call it yourself. You just define it, and React decides when to run it.

## Layer 2 — Rendering means "React called your function"

When React calls `Greeting()`, we say the component **renders**. The return value is a _description_ of UI, not actual DOM. Think of it as a blueprint.

```
   React calls Greeting()   →   returns a blueprint   →   React builds/updates real DOM
```

## Layer 3 — A plain variable cannot make the screen update

Beginners always try this first. It is the single most instructive failure in React.

```jsx
function Counter() {
  let count = 0; // ❌ a plain local variable

  function handleClick() {
    count = count + 1;
    console.log(count); // logs 1, 2, 3... it really IS changing
  }

  return (
    <div>
      <p>{count}</p> {/* but this ALWAYS shows 0 */}
      <button onClick={handleClick}>Add</button>
    </div>
  );
}
```

Two things go wrong, and you must be able to state both:

**Problem A — React does not know.**
Changing a normal variable is invisible to React. Nobody told React "something changed, please re-render." So the function is never called again, so the screen never changes.

**Problem B — the value would not survive anyway.**
`count` is a _local variable inside a function_. Every time the function runs, `let count = 0` runs again and resets it to 0. Local variables die when the function ends. So even if React _did_ re-render, you would be back to 0.

So we need a value that has **two special powers**:

```
   POWER 1: Persistence  →  it survives between renders (React stores it outside your function)
   POWER 2: Reactivity   →  changing it tells React "re-render this component"
```

A value with those two powers is called **state**, and the tool that creates it is `useState`.

## Layer 4 — useState gives a variable those two powers

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
  }

  return (
    <div>
      <p>{count}</p>
      <button onClick={handleClick}>Add</button>
    </div>
  );
}
```

Now it works. Read the line slowly:

```
   const [ count , setCount ] = useState( 0 )
           │        │                     │
           │        │                     └── the value on the FIRST render only
           │        └──────────────────────── a function that changes it AND triggers a re-render
           └───────────────────────────────── the value for THIS render (read-only)
```

Say this sentence out loud until it is automatic:

> **"`count` is what the value is _right now_. `setCount` is the only way to change it. Calling `setCount` schedules a re-render."**

## Layer 5 — The snapshot model (this is the layer most people never learn)

Here is the mental model that separates beginners from professionals.

**Every render creates its own permanent snapshot of state.**

When React calls your component function, it hands over a value for `count`. Inside _that particular run of the function_, `count` is a **constant**. It will never change. Not after `setCount`. Not ever. That run of the function is frozen in time, like a photograph.

When you call `setCount`, React does **not** go back and edit the photograph. It stores a new value and **takes a brand-new photograph** by calling your function again — and in _that_ new run, `count` is a different constant.

```
   RENDER #1                  RENDER #2                  RENDER #3
   ┌───────────────┐          ┌───────────────┐          ┌───────────────┐
   │  count === 0  │          │  count === 1  │          │  count === 2  │
   │  (frozen)     │  ──►     │  (frozen)     │  ──►     │  (frozen)     │
   └───────────────┘          └───────────────┘          └───────────────┘
        setCount(1)                setCount(2)                setCount(3)
```

This immediately explains the #1 confusing behaviour in React:

```jsx
function handleClick() {
  console.log(count); // 0
  setCount(count + 1);
  console.log(count); // STILL 0 — not 1!
}
```

Beginners say "setState is asynchronous." That is a half-truth that leads to wrong conclusions. The precise truth is:

> **`count` is a constant belonging to this render. Nothing that happens later in this render can change it. The new value only exists in the _next_ render.**

This one idea will resolve maybe 60% of the React state bugs you will ever hit.

## Layer 6 — Batching: multiple setState calls, one re-render

```jsx
function handleClick() {
  setCount(count + 1); // count is 0  →  "set it to 1"
  setCount(count + 1); // count is STILL 0  →  "set it to 1"
  setCount(count + 1); // count is STILL 0  →  "set it to 1"
}
```

Result: `count` becomes **1**, not 3. Because in this render `count` is frozen at 0, so all three calls say the same thing.

React also **batches** these: it does not re-render three times. It collects all the updates triggered by one event, and does **one** re-render at the end. This is a performance optimization — imagine a form updating five fields; you want one repaint, not five.

**The fix — the functional updater form:**

```jsx
function handleClick() {
  setCount((prev) => prev + 1); // "take whatever it is, add 1"
  setCount((prev) => prev + 1); // "take whatever it is, add 1"
  setCount((prev) => prev + 1); // "take whatever it is, add 1"
}
```

Result: **3**. ✅

Why? Because you are no longer passing a _value_ — you are passing a **recipe**. React puts the recipes in a queue and executes them one after another, feeding each one the result of the previous.

```
   VALUE FORM                          FUNCTION FORM
   queue: [1, 1, 1]                    queue: [+1, +1, +1]
   final = last one = 1  ❌            start 0 → 1 → 2 → 3 = 3  ✅
```

**Rule of thumb to memorize:**

> If the new value **depends on the old value**, use the function form.

## Layer 7 — Hooks are a general mechanism, not just state

`useState` is one member of a family. All Hooks follow the same idea: _a function starting with `use` that lets a function component tap into React's internals._

```
                           HOOKS
                             │
      ┌──────────────┬───────┴───────┬──────────────┬─────────────┐
      │              │               │              │             │
   STATE          EFFECTS        REFERENCES      CONTEXT     PERFORMANCE
   useState        useEffect       useRef        useContext    useMemo
   useReducer                                                  useCallback
```

We will meet each one. But first — analogies, so none of this ever leaves your head.

---

# Real-Life Analogies

## 1. State = The Whiteboard in a Restaurant Kitchen 🍽️

A restaurant has a whiteboard on the wall showing **Table 5: 2 steaks, 1 salad**.

- The **whiteboard** is state — it records what is true _right now_.
- The **waiter** is the only person allowed to write on it — that is `setState`. Cooks may read it; they may not edit it.
- When the whiteboard changes, a bell rings and **every cook re-reads the board** and re-plates accordingly — that is the re-render.
- Nobody walks around telling each cook individually "hey, add a steak." They just update the board. That is declarative.

**And the snapshot idea:** a cook who took a photo of the board at 7:01 pm will keep seeing the 7:01 board no matter what the waiter writes at 7:02. He must wait for the bell (the next render) to see the new board.

## 2. Props vs State = Hotel 🏨

- **Props** are what the _hotel_ gives you when you check in: a room number, a key card, a floor. **You cannot change them yourself.** If you want a different room, you must ask the front desk (the parent component).
- **State** is what is _inside_ your room: the TV channel, the thermostat, whether the curtains are open. **You control it completely**, and the hotel does not.

> Props come from above and are read-only. State is born inside and is yours.

## 3. useState = Bank Account 🏦

- `useState(1000)` = opening an account with a $1000 balance.
- `balance` = your statement — a _printed_ number, correct as of the moment it was printed. You cannot make money appear by scribbling on the statement.
- `setBalance(...)` = filing a transaction at the counter. Only the bank can change the real balance.
- Reading the same statement after filing a deposit still shows the old number — the bank issues a **new statement** (a new render) once processed. That is the snapshot model.
- **Batching** = you file three deposit slips at 4:59 pm; the bank processes them together in the nightly batch and issues one new statement.

## 4. Re-render = School Attendance Board 🏫

The principal does not walk to each classroom to announce a change. He updates the **central board**; every teacher checks the board and adjusts. One source of truth, many readers.

## 5. useEffect = Post Office Standing Instructions 📮

You tell the post office: _"Whenever my address changes, forward my mail to the new address; and when I cancel this service, stop forwarding."_

- The **instruction** = your effect function.
- "Whenever my address changes" = the **dependency array**.
- "When I cancel, stop forwarding" = the **cleanup function**.
- The effect runs _after_ you have moved in (after render/paint), not while the removal van is still driving.

## 6. useRef = A Sticky Note in Your Pocket 🗒️

You write a phone number on a sticky note and put it in your pocket. It stays with you all day (persists across renders), but **nobody else can see it, and writing on it does not make anyone react** (no re-render). Perfect for timer IDs, previous values, and DOM handles.

## 7. useContext = Building-Wide Announcement System 🏢

Normally, to get a message from the CEO on floor 10 down to an intern on floor 1, you pass it person-to-person through every floor — that is **prop drilling**, and it is exhausting. Context is the building's PA system: broadcast once, anyone on any floor who tunes in hears it directly.

## 8. useReducer = Bank Teller with a Rulebook 📋

Instead of you editing the ledger, you hand the teller a **request slip**: `{ type: "DEPOSIT", amount: 500 }`. The teller consults the official rulebook (the reducer function) and computes the new balance. All money logic lives in one audited place — not scattered across the branch.

## 9. useMemo / useCallback = Pre-cooked Stock in a Kitchen 🥘

Boiling stock takes 3 hours. You do not re-boil it for every order. You make it once and reuse it **until the ingredients change**. That is memoization. But note: storing stock takes fridge space — so you only do it for genuinely expensive things, not for boiling an egg.

## 10. Rules of Hooks = Numbered Airport Boarding 🛫

The gate agent calls Group 1, Group 2, Group 3 — **always in the same order, every flight**. She does not check names; she trusts the order. If one day you skipped Group 2, everyone after would get the wrong seat. React identifies your Hooks by **call order**, not by name — which is exactly why Hooks must never be inside an `if`.

---

# Visual Diagrams

## Diagram 1 — The React data-flow loop

```
        ┌────────────────────────────────────────────────┐
        │                                                │
        ▼                                                │
   ┌─────────┐   user clicks   ┌──────────────┐          │
   │  SCREEN │ ──────────────► │ EVENT HANDLER│          │
   └─────────┘                 └──────┬───────┘          │
        ▲                             │ setState(...)    │
        │ React updates DOM           ▼                  │
   ┌────┴─────┐               ┌───────────────┐          │
   │  COMMIT  │ ◄──────────── │  STATE STORE  │──────────┘
   └──────────┘   re-render   │ (inside React)│
                              └───────────────┘

        You only ever write the arrow marked "setState".
        React owns every other arrow.
```

## Diagram 2 — Props flow down, events flow up

```
                    ┌──────────────────┐
                    │   <App />        │   ← state lives here
                    │   cart = [...]   │
                    └───┬──────────┬───┘
            props ↓     │          │     ↑ callback (event)
                        ▼          │
              ┌─────────────┐  ┌───┴──────────┐
              │ <CartBadge> │  │ <ProductCard>│
              │  count={3}  │  │ onAdd={fn}   │
              └─────────────┘  └──────────────┘

   Data travels DOWN as props.  Requests to change travel UP as functions.
   This is called "one-way data flow".
```

## Diagram 3 — What one render actually does

```
   setCount(1)
        │
        ▼
   ┌──────────────────┐
   │ 1. SCHEDULE      │  React marks the component "dirty"
   └────────┬─────────┘
            ▼
   ┌──────────────────┐
   │ 2. RENDER        │  React CALLS your function again
   │                  │  → returns a new element tree (blueprint)
   └────────┬─────────┘
            ▼
   ┌──────────────────┐
   │ 3. RECONCILE     │  Compare new blueprint  vs  old blueprint
   │    (diffing)     │  → produce a minimal list of changes
   └────────┬─────────┘
            ▼
   ┌──────────────────┐
   │ 4. COMMIT        │  Apply ONLY those changes to the real DOM
   └────────┬─────────┘
            ▼
   ┌──────────────────┐
   │ 5. EFFECTS       │  Browser paints, then useEffect callbacks run
   └──────────────────┘
```

## Diagram 4 — Where state actually lives

```
   YOUR CODE                       REACT'S INTERNAL MEMORY (the Fiber node)
   ─────────────────────           ────────────────────────────────────────
   function Counter() {            Counter's hook list:
     useState(0)      ────────────►  [0] → { value: 3, queue: [] }
     useState("")     ────────────►  [1] → { value: "hi", queue: [] }
     useEffect(...)   ────────────►  [2] → { deps: [3], cleanup: fn }
   }                                       ▲
                                           │
              Matched purely by ORDER (index 0, 1, 2) — never by name.
```

## Diagram 5 — The lifecycle of useEffect

```
   MOUNT                UPDATE (deps changed)            UNMOUNT
   ─────                ─────────────────────            ───────
   render               render                           —
     ↓                    ↓                              ↓
   paint                paint                          cleanup()
     ↓                    ↓                              ↓
   effect()             cleanup()  ← from LAST run     component gone
                          ↓
                        effect()
```

## Diagram 6 — Choosing the right Hook

```
                 Does the value change over time?
                          │
              ┌───── no ──┴── yes ─────┐
              ▼                        ▼
        plain const          Should the screen update when it changes?
                                       │
                           ┌─── no ────┴──── yes ───┐
                           ▼                        ▼
                        useRef              Is the update logic complex
                                            or are many fields linked?
                                                    │
                                        ┌─── no ────┴─── yes ───┐
                                        ▼                       ▼
                                     useState               useReducer
```

---

# Memory Tricks

**1. The core equation — "UI = f(state)"**
Say it as: _"You Interface equals function of state."_ If the screen is wrong, either your state is wrong or your function is wrong. There is no third option. This is your debugging compass.

**2. `useState` returns — "Value, Setter" → "V, S" → "Very Simple"**
Position 0 = **V**alue, position 1 = **S**etter. Always. `const [thing, setThing]`.

**3. Naming convention — "X and setX"**
`user / setUser`, `isOpen / setIsOpen`, `cart / setCart`. Never invent other names; every React codebase on earth uses this.

**4. When to use the functional updater — "PDF: Previous Depends → Function"**
If the **P**revious value is **D**epended on, use the **F**unction form.

**5. The Rules of Hooks — "TOP"**

- **T**op level only (never in loops, conditions, or nested functions)
- **O**nly in React functions (components or other Hooks)
- **P**refix with `use`

**6. Props vs State — "Props are Passed, State is Stored"**
Both start with the same letters as their meaning. Props come from a **P**arent. State **S**tays inside.

**7. useEffect dependency array — the "3 Moods" trick**

```
   useEffect(fn)          → no array   → runs after EVERY render   ("always")
   useEffect(fn, [])      → empty      → runs ONCE on mount        ("once")
   useEffect(fn, [a, b])  → filled     → runs when a or b changes  ("on change")
```

Say: **"Always / Once / On-change."**

**8. Immutability — "Copy, Change, Set"**
Never edit state directly. Always: make a **C**opy, **C**hange the copy, **S**et the copy. `CCS`.

**9. useMemo vs useCallback — "Memo = Value, Callback = Function"**
`useMemo` remembers **what a function returned**. `useCallback` remembers **the function itself**. Mnemonic: _"Memo caches the meal; Callback caches the chef."_

**10. Lifting state up — "State lives at the lowest common ancestor"**
Picture a family tree: if two cousins need the same secret, it must be held by their shared grandparent.

---

# Explain Every Keyword

We will now take real lines of code and dissect **every single token**. Nothing is assumed.

## Line 1 — The import

```jsx
import { useState } from "react";
```

| Token          | Meaning                                                                                                                                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `import`       | An ES Modules keyword. It means "bring code from another file into this file." Files in JavaScript are isolated by default; nothing is global.                                                                                                             |
| `{ useState }` | **Named import** with destructuring braces. The React package exports many things; the braces mean _"give me specifically the one named `useState`"_. Without braces you would be asking for the package's **default** export, which is a different thing. |
| `useState`     | The exact name React uses. Case-sensitive: `usestate` or `UseState` will fail.                                                                                                                                                                             |
| `from`         | Keyword separating _what_ you import from _where_.                                                                                                                                                                                                         |
| `"react"`      | The **module specifier**. No `./` prefix, so this is not a file path — it means "look in `node_modules` for a package called `react`." A `./` prefix (e.g. `"./Counter"`) would mean a local file.                                                         |
| `;`            | Statement terminator. Optional in JS, but standard in professional code.                                                                                                                                                                                   |

## Line 2 — The state declaration

```jsx
const [count, setCount] = useState(0);
```

| Token      | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `const`    | Declares a variable that **cannot be reassigned** after creation. Why `const` and not `let`? Because you must _never_ write `count = 5`. The only legal way to change state is `setCount`. Using `const` makes JavaScript itself enforce that rule — the compiler becomes your teammate. Note: `const` blocks _reassignment_, not _mutation_, which is why `const obj = {}` still allows `obj.x = 1` — and why we still need the immutability discipline separately. |
| `[ ... ]`  | **Array destructuring**. This is plain JavaScript, not React. `const [a, b] = [10, 20]` assigns `a = 10, b = 20`. It unpacks an array by **position**.                                                                                                                                                                                                                                                                                                               |
| `count`    | _Your chosen name_ for the value at index 0. React does not know or care about this name. You could write `const [banana, setBanana]` and it would work identically.                                                                                                                                                                                                                                                                                                 |
| `,`        | Separator between destructured positions.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `setCount` | _Your chosen name_ for the function at index 1. Convention: `set` + the capitalized state name.                                                                                                                                                                                                                                                                                                                                                                      |
| `=`        | Assignment.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `useState` | The Hook function itself.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `(0)`      | The **initial value** — used _only_ on the very first render of this component instance. On every later render this argument is completely ignored. Beginners often assume passing a new value here resets the state; it does not.                                                                                                                                                                                                                                   |
| `;`        | Terminator.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

**Why an array and not an object?** Because arrays destructure by **position**, so _you_ choose the names freely. If `useState` returned `{ value, setValue }`, you would be forced to rename on every use: `const { value: count, setValue: setCount } = useState(0)`. Ugly. Ten state variables would be unbearable. This is a deliberate ergonomic decision by the React team — and a very common interview question.

## Line 3 — JSX with an event handler

```jsx
<button onClick={() => setCount(count + 1)}>Add</button>
```

| Token                                    | Meaning                                                                                                                                                                                                                                                                           |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<button>`                               | Lowercase tag → React creates a real HTML `<button>` element. (Capitalized would mean _your_ component.)                                                                                                                                                                          |
| `onClick`                                | React's **synthetic event** prop. Note the camelCase — HTML uses `onclick`, React uses `onClick`. React does not attach a listener directly to this button; it uses one delegated listener at the app root (details in Internal Working).                                         |
| `=`                                      | Assigns a value to the prop.                                                                                                                                                                                                                                                      |
| `{ ... }`                                | **The JSX escape hatch.** Inside JSX, curly braces mean _"stop reading this as markup; evaluate this as JavaScript."_ Everything between the braces is real JS.                                                                                                                   |
| `() => ...`                              | An **arrow function**. `()` = no parameters; `=>` = "returns"; the body follows. We need a function here, not a call.                                                                                                                                                             |
| Why not `onClick={setCount(count + 1)}`? | Because that **calls** the function immediately during render and passes its return value (`undefined`) as the handler. Result: an infinite render loop or nothing happening. `onClick` needs a **recipe to run later**, not a result now. This is _the_ most common JSX mistake. |
| `setCount(count + 1)`                    | The actual state update, executed only when clicked.                                                                                                                                                                                                                              |
| `>Add<`                                  | The button's visible text (its children).                                                                                                                                                                                                                                         |
| `</button>`                              | Closing tag. JSX requires every tag to be closed — even `<img />` and `<br />`.                                                                                                                                                                                                   |

## Line 4 — Rendering a value

```jsx
<p>You clicked {count} times</p>
```

- `{count}` — braces again: evaluate JavaScript and insert the result as text.
- If `count` is `3`, React renders "You clicked 3 times".
- What can go in braces? Strings, numbers, arrays of elements, JSX. What is **ignored**? `null`, `undefined`, `false`, `true` — they render nothing (this is why `{isLoggedIn && <Profile />}` works as a conditional). What **crashes**? A plain object — React cannot decide how to display `{ a: 1 }`, hence the famous error _"Objects are not valid as a React child."_

## Line 5 — An effect

```jsx
useEffect(() => {
  document.title = `Count: ${count}`;
}, [count]);
```

| Token                   | Meaning                                                                                                                                                                           |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useEffect`             | The Hook for **side effects** — anything that reaches outside React (the DOM, network, timers, localStorage, subscriptions).                                                      |
| `(`                     | Opens the argument list. It takes **two** arguments.                                                                                                                              |
| `() => { ... }`         | **Argument 1**: the effect function. React stores it and runs it _after_ the browser paints.                                                                                      |
| `document.title`        | Plain browser API. `document` is the global object representing the page; `.title` is the text in the browser tab.                                                                |
| `` `Count: ${count}` `` | A **template literal** — backticks, not quotes. `${...}` embeds a JS expression inside the string.                                                                                |
| `,`                     | Separates the two arguments.                                                                                                                                                      |
| `[count]`               | **Argument 2**: the dependency array. It means _"only re-run this effect if `count` is different from last time."_ React compares each item with `Object.is` (essentially `===`). |
| `)` `;`                 | Close and terminate.                                                                                                                                                              |

---

# Code Examples

Each example follows the same discipline: **code → line-by-line → what happens internally → why it works.**

## Example 1 — The Counter (the "Hello World" of state)

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h2>Count: {count}</h2>
      <button onClick={() => setCount(count + 1)}>Increase</button>
      <button onClick={() => setCount(count - 1)}>Decrease</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}

export default Counter;
```

**Line by line**

1. `import { useState } from "react";` — pull the Hook in.
2. `function Counter() {` — define a component; capital `C` is mandatory for React to treat it as a component rather than an HTML tag.
3. `const [count, setCount] = useState(0);` — create one piece of state, initially `0`.
4. `return (` — the parentheses let the JSX span multiple lines safely. Without them, JavaScript's **automatic semicolon insertion** would insert a `;` right after `return` and your component would return `undefined`. This is a real bug that has burned every React developer once.
5. `<div>` — a single root wrapper. A component must return **one** root node (or a Fragment `<>...</>`), because a function can only return one value.
6. `<h2>Count: {count}</h2>` — braces evaluate `count` and print it.
   7–9. Three buttons, three arrow functions, three different updates. `setCount(0)` shows that you can set an absolute value, not only increments.
7. `export default Counter;` — makes this component importable elsewhere. `default` means the importer may name it anything: `import Whatever from "./Counter"`.

**What happens internally when you click "Increase"**

```
   1. Browser fires a click on the root container.
   2. React's synthetic event system routes it to your arrow function.
   3. setCount(1) is called.
   4. React compares new value (1) with current (0) using Object.is → different.
   5. React marks the Counter fiber as "needs update" and schedules work.
   6. Event handler finishes → React flushes the batch.
   7. React CALLS Counter() again. This time useState(0) IGNORES the 0
      and returns the stored value 1.
   8. New element tree returned: <h2>Count: 1</h2> ...
   9. Reconciliation: compare old tree vs new tree.
      Only the text node inside <h2> differs.
  10. Commit: React executes exactly one DOM operation —
      textNode.nodeValue = "Count: 1"
      The <div> and the three <button>s are NOT touched or recreated.
  11. Browser paints.
```

**Why it works**
Because `count` lives in React's internal memory attached to this component instance, not in the function's local scope — so it survives. And because `setCount` is not just an assignment; it is a _notification_ that triggers the whole pipeline above.

**A subtle detail worth noticing:** if you click "Reset" when `count` is already `0`, React sees the value is unchanged (`Object.is(0, 0)` is true) and **bails out** — no re-render at all. React is doing work on your behalf to avoid pointless renders.

## Example 2 — Controlled form input (state ↔ input two-way binding)

```jsx
import { useState } from "react";

function NameForm() {
  const [name, setName] = useState("");

  function handleChange(event) {
    setName(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();
    alert("Hello, " + name);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" value={name} onChange={handleChange} />
      <p>Live preview: {name}</p>
      <button type="submit" disabled={name.trim() === ""}>
        Submit
      </button>
    </form>
  );
}
```

**Line by line**

- `useState("")` — an empty string start. Important: **not `useState()`**, which would give `undefined` and turn the input into an _uncontrolled_ one, producing React's famous warning _"A component is changing an uncontrolled input to be controlled."_
- `handleChange(event)` — React passes a **SyntheticEvent** object to every handler. It wraps the native browser event with a consistent cross-browser API.
- `event.target` — the DOM element that fired the event (the `<input>`).
- `event.target.value` — the full current text in that input.
- `event.preventDefault()` — stops the browser's default behaviour. For a form submit, the default is _reload the whole page_, which would destroy all your React state. In a single-page app you almost always call this.
- `value={name}` — this is what makes the input **controlled**: the input's displayed text is dictated by state.
- `onChange={handleChange}` — note: **no parentheses**. We pass the function; React calls it. Writing `onChange={handleChange()}` would call it immediately during render.
- `disabled={name.trim() === ""}` — a **derived value**. Do _not_ create a `const [isValid, setIsValid] = useState(false)` for this. Calculate it during render; it is always correct and can never fall out of sync.

**Internal flow of typing one letter**

```
   You press "A"
        ↓
   Browser updates the input's internal value, fires "input" event
        ↓
   React's onChange handler runs → setName("A")
        ↓
   Re-render: NameForm() runs, name === "A"
        ↓
   React sees <input value="A"> vs DOM's current value "A"
        ↓
   Commit: the <p> preview text updates; button's disabled flips to false
```

**Why it works — the controlled-component loop**

```
   ┌──────────────────────────────────────────┐
   │                                          │
   ▼                                          │
  STATE ──── value={name} ────► INPUT ─── onChange ───┐
   ▲                                                  │
   └────────────── setName(...) ──────────────────────┘

   React state is the SINGLE SOURCE OF TRUTH.
   The DOM input is just a mirror of it.
```

This is powerful: because the value is in state, you can now validate it, transform it (`setName(e.target.value.toUpperCase())`), reset it, or pre-fill it from an API — all with ordinary JavaScript.

## Example 3 — Object state and the immutability rule

```jsx
import { useState } from "react";

function ProfileForm() {
  const [user, setUser] = useState({
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@example.com",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setUser((prevUser) => ({
      ...prevUser,
      [name]: value,
    }));
  }

  return (
    <div>
      <input name="firstName" value={user.firstName} onChange={handleChange} />
      <input name="lastName" value={user.lastName} onChange={handleChange} />
      <input name="email" value={user.email} onChange={handleChange} />
      <p>
        {user.firstName} {user.lastName} — {user.email}
      </p>
    </div>
  );
}
```

**Line by line**

- `useState({...})` — state can hold any value: number, string, boolean, array, object, `null`.
- `const { name, value } = event.target;` — **object destructuring** (by key, unlike array destructuring by position). Pulls the input's `name` attribute and its current `value`.
- `setUser(prevUser => ({ ... }))` — the functional form again, because the new object is built _from_ the old one.
- **The extra parentheses `({ ... })` are essential.** An arrow function body starting with `{` is read as a _code block_, not an object. Wrapping in `( )` tells JavaScript "this is an expression to return." Forgetting this returns `undefined` and wipes your state.
- `...prevUser` — the **spread operator**. It copies every key/value from the old object into the new one. This is what preserves the fields you are not editing.
- `[name]: value` — a **computed property name**. The square brackets mean _"use the value of the variable `name` as the key."_ If `name` is `"email"`, this becomes `email: value`. This single line lets one handler serve all three inputs.

**Why you must never mutate**

```jsx
// ❌ WRONG
user.firstName = "Grace";
setUser(user);
```

Here is exactly why this fails, in two steps:

1. **React compares by reference, not by content.** When you call `setUser(user)`, React runs `Object.is(oldUser, newUser)`. Since you passed the _same object_, they are identical → React concludes "nothing changed" → **no re-render**. Your data changed but the screen did not. Classic ghost bug.
2. Even when it _appears_ to work (because some other state change forces a render), you have destroyed the previous value. React relies on old-vs-new comparisons for `useEffect` dependencies, `useMemo`, and `React.memo`. Mutation makes old and new the same object, so all of those optimizations silently break.

```
   MUTATION (broken)                    IMMUTABLE UPDATE (correct)

   ref A ──► { name: "Grace" }          ref A ──► { name: "Ada"   }   (old, untouched)
     ▲                                  ref B ──► { name: "Grace" }   (new)
     │                                    ▲
   old and new are the SAME box         different boxes → Object.is false → re-render ✅
   → Object.is true → no re-render ❌
```

**Copy, Change, Set.** Every time.

**Array cheat-sheet (memorize the safe operations):**

| Goal            | ❌ Mutating (never)  | ✅ Immutable (always)                                                      |
| --------------- | -------------------- | -------------------------------------------------------------------------- |
| Add to end      | `arr.push(x)`        | `setArr([...arr, x])`                                                      |
| Add to start    | `arr.unshift(x)`     | `setArr([x, ...arr])`                                                      |
| Remove by id    | `arr.splice(i, 1)`   | `setArr(arr.filter(item => item.id !== id))`                               |
| Update one item | `arr[i].done = true` | `setArr(arr.map(item => item.id === id ? { ...item, done: true } : item))` |
| Sort            | `arr.sort()`         | `setArr([...arr].sort())`                                                  |
| Reverse         | `arr.reverse()`      | `setArr([...arr].reverse())`                                               |

Memory aid: **`push`, `pop`, `splice`, `sort`, `reverse` mutate. `map`, `filter`, `slice`, `concat`, and spread do not.**

## Example 4 — useEffect: fetching data

```jsx
import { useState, useEffect } from "react";

function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchUser() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/users/${userId}`);
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        if (!ignore) setUser(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchUser();

    return () => {
      ignore = true;
    }; // cleanup
  }, [userId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p>Error: {error}</p>;
  if (!user) return <p>No user found.</p>;

  return <h2>{user.name}</h2>;
}
```

**Line by line**

- `function UserProfile({ userId })` — destructuring props directly in the parameter list.
- Three state variables: the data, the loading flag, the error. This trio is the standard "async state" pattern.
- `useState(null)` for `user` — `null` clearly means "we have nothing yet", which is different from `{}` ("we have an empty user").
- `useEffect(() => { ... }, [userId])` — run this after render, and re-run whenever `userId` changes.
- `let ignore = false;` — a flag scoped to _this particular run_ of the effect. This is the **race-condition guard**.
- `async function fetchUser()` — declared _inside_ the effect. The effect callback itself must **not** be `async`, because an async function returns a Promise, and React expects the return value to be a _cleanup function_.
- `await fetch(...)` — starts an HTTP request; `await` pauses until the response arrives.
- `response.ok` — `true` for status 200–299. Important: `fetch` does **not** throw on 404 or 500, only on network failure. You must check `ok` yourself.
- `response.json()` — reads and parses the body. Also asynchronous, hence a second `await`.
- `if (!ignore) setUser(data)` — only update state if this effect run is still the current one.
- `return () => { ignore = true; }` — the **cleanup function**. React runs it before the next effect run and when the component unmounts.

**Why the cleanup matters — the race condition**

```
   User clicks user 1, then quickly clicks user 2.

   WITHOUT cleanup:
   t=0   fetch(user 1) starts ─────────────────────────► arrives at t=900ms
   t=100 fetch(user 2) starts ──────► arrives at t=300ms
                                       setUser(user 2)   ← correct
                                                          setUser(user 1) ← WRONG, overwrites!
   Screen shows user 1 while the URL says user 2.

   WITH cleanup:
   At t=100, React runs cleanup of effect #1 → ignore = true
   → when user 1's response lands, its setUser is skipped. ✅
```

Also: without cleanup, if the component unmounted, you would be setting state on a component that no longer exists — wasted work and, in older React versions, a memory-leak warning.

**Why the dependency array is `[userId]`**
The effect _reads_ `userId`. Anything an effect reads from component scope (props, state, or values derived from them) must be listed. If you wrote `[]`, the effect would capture the first `userId` forever and never refetch when the prop changes — a **stale closure** bug.

## Example 5 — Timer with useEffect cleanup

```jsx
import { useState, useEffect } from "react";

function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return <p>Elapsed: {seconds}s</p>;
}
```

**Line by line**

- `setInterval(fn, 1000)` — a browser API that runs `fn` every 1000 ms and returns a numeric ID.
- `setSeconds(prev => prev + 1)` — **the functional form is mandatory here.** The interval callback was created once and closed over `seconds === 0` forever. Writing `setSeconds(seconds + 1)` would set it to `1` every single tick — the timer would freeze at 1. This is the textbook **stale closure**.
- `return () => clearInterval(id)` — stops the interval when the component unmounts. Without it, the interval keeps firing forever, holding the component in memory. Navigate between pages ten times and you have ten zombie timers burning CPU.
- `[]` — the empty array means "set this up once, on mount, and never again."

**Internal flow**

```
   Mount  → render → paint → effect runs → interval created (id = 7)
   1000ms → setSeconds(prev=>prev+1) → re-render (deps [] unchanged → effect NOT re-run)
   2000ms → same
   ...
   Unmount → cleanup runs → clearInterval(7) → interval destroyed
```

Notice the elegance: the component re-renders every second, but the effect runs **once**, because its dependency array is empty. Render count and effect count are independent.

## Example 6 — useRef: a value that persists without re-rendering

```jsx
import { useState, useRef, useEffect } from "react";

function SearchBox() {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const renderCount = useRef(0);

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  renderCount.current = renderCount.current + 1;

  return (
    <div>
      <input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <p>Renders so far: {renderCount.current}</p>
    </div>
  );
}
```

**Line by line**

- `useRef(null)` — returns a **mutable box**: `{ current: null }`. That same box object is handed back on every render.
- `ref={inputRef}` — a special React prop. After the commit phase, React sets `inputRef.current` to the actual DOM `<input>` element.
- `inputRef.current.focus()` — a real DOM method. This runs inside `useEffect` and not during render, because during render the DOM node does not exist yet.
- `renderCount.current = renderCount.current + 1` — mutating a ref is allowed and does **not** trigger a re-render. If this were state, incrementing it during render would cause an infinite loop.

**The key distinction — burn this in:**

```
   useState : "Remember this AND tell everyone when it changes."   (re-render)
   useRef   : "Remember this, quietly."                            (no re-render)
```

Use `useRef` for: DOM handles, timer IDs, previous values, "has this already run" flags, WebSocket instances, scroll positions you do not display.

## Example 7 — useReducer: when state logic gets complicated

```jsx
import { useReducer } from "react";

const initialState = { count: 0, step: 1 };

function reducer(state, action) {
  switch (action.type) {
    case "increment":
      return { ...state, count: state.count + state.step };
    case "decrement":
      return { ...state, count: state.count - state.step };
    case "setStep":
      return { ...state, step: action.payload };
    case "reset":
      return initialState;
    default:
      throw new Error("Unknown action: " + action.type);
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <div>
      <p>
        Count: {state.count} (step {state.step})
      </p>
      <button onClick={() => dispatch({ type: "increment" })}>+</button>
      <button onClick={() => dispatch({ type: "decrement" })}>−</button>
      <button onClick={() => dispatch({ type: "setStep", payload: 5 })}>
        Step 5
      </button>
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
    </div>
  );
}
```

**Line by line**

- `reducer(state, action)` — a **pure function**: same inputs always give the same output, and it never touches anything outside itself. It takes the current state plus a description of what happened, and returns the _next_ state.
- `action` — a plain object. By convention it has a `type` (a string describing what happened) and optionally a `payload` (the data needed).
- `switch (action.type)` — routes to the right rule.
- `return { ...state, count: ... }` — immutable update again, same rules as `useState`.
- `default: throw` — catches typos in action names loudly instead of silently doing nothing.
- `useReducer(reducer, initialState)` — returns `[state, dispatch]`.
- `dispatch({ type: "increment" })` — "an increment happened." The component does not compute anything; it just reports the event.

**Why this is better for complex state**
All the _how_ lives in one testable, pure function. Components only describe _what happened_. You can unit-test `reducer` with no React at all: `expect(reducer({count:0,step:1}, {type:"increment"})).toEqual({count:1,step:1})`.

## Example 8 — A custom Hook

```jsx
import { useState, useEffect } from "react";

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

// ---- Using it ----
function ThemeToggle() {
  const [theme, setTheme] = useLocalStorage("theme", "light");

  return (
    <button onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
      Current theme: {theme}
    </button>
  );
}
```

**Line by line**

- `function useLocalStorage(...)` — the `use` prefix is not decoration; it is how React's linter knows to enforce the Rules of Hooks inside this function.
- `useState(() => {...})` — **lazy initialization**. Passing a _function_ means React calls it only on the first render. If you wrote `useState(JSON.parse(localStorage.getItem(key)))` directly, that expensive read-and-parse would execute on **every single render**, and its result would be thrown away every time after the first.
- `JSON.parse` / `JSON.stringify` — localStorage stores only strings, so objects must be converted both ways.
- `try/catch` — localStorage can throw (private browsing mode, quota exceeded, corrupted JSON). Defensive code is professional code.
- The `useEffect` writes back to localStorage whenever the key or value changes.
- `return [value, setValue]` — mimicking the `useState` shape so the Hook feels native to use.

**The crucial concept: custom Hooks share LOGIC, not STATE.**

```
   Component A ──uses useLocalStorage──► its OWN useState instance
   Component B ──uses useLocalStorage──► a SEPARATE useState instance

   Two components calling the same Hook do NOT share a value.
   They each get their own copy of the machinery.
```

If you need components to _share the same value_, you need lifted state or Context — not a custom Hook. This distinction is a very common interview question and a very common beginner misunderstanding.

---

# Internal Working

Understanding this section is what makes the difference between someone who _uses_ React and someone who _understands_ React.

## Part 1 — JSX is not HTML

JSX is syntax sugar. A build tool (Babel, SWC, or esbuild) transforms it before the browser ever sees it.

```jsx
// You write:
<h2 className="title">Count: {count}</h2>

// The compiler produces (classic transform):
React.createElement("h2", { className: "title" }, "Count: ", count)

// Which evaluates to a plain object:
{
  type: "h2",
  props: { className: "title", children: ["Count: ", 3] },
  key: null,
  ref: null
}
```

That object is a **React element**: a lightweight, immutable _description_ of UI. It is not a DOM node. Creating one is as cheap as creating any small object — which is why re-rendering is not automatically "expensive."

This also explains `className` instead of `class`: the props become object keys, and `class` is a reserved word in JavaScript. Same reason for `htmlFor` instead of `for`.

## Part 2 — Where state is actually stored: the Fiber tree

React maintains an internal tree of **Fiber** nodes — one per component instance. A Fiber is a JavaScript object holding everything React knows about that instance: its type, its props, its DOM node, its position in the tree, and — critically — a **linked list of Hooks**.

```
   FIBER for <Counter />
   ┌────────────────────────────────────┐
   │ type:        Counter               │
   │ stateNode:   <div> (real DOM)      │
   │ memoizedState: ──┐                 │
   └──────────────────┼─────────────────┘
                      ▼
             ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
             │ Hook 0       │ ──► │ Hook 1       │ ──► │ Hook 2       │ ──► null
             │ state: 3     │     │ state: "hi"  │     │ deps: [3]    │
             │ queue: []    │     │ queue: []    │     │ cleanup: fn  │
             └──────────────┘     └──────────────┘     └──────────────┘
```

When React calls your component, it walks this list with an internal cursor:

```
   1st useState() call  →  reads Hook 0, advances cursor
   2nd useState() call  →  reads Hook 1, advances cursor
   1st useEffect() call →  reads Hook 2, advances cursor
```

**This is the entire reason for the Rules of Hooks.** React has no idea what your variables are called. It matches Hooks purely by the **order in which they are called**. So if you write:

```jsx
if (isLoggedIn) {
  const [name, setName] = useState(""); // ❌ conditional Hook
}
const [age, setAge] = useState(0);
```

then on the first render (logged in) `age` occupies Hook slot 1; on the next render (logged out) `age` reads Hook slot **0** — which contains the _name_ state. Your number becomes a string, or React crashes with _"Rendered fewer hooks than expected."_

> **Say it in an interview like this:** _"React stores Hooks in an ordered list per component and matches them by call index, not by name. Conditional Hooks shift the indexes, so state gets attached to the wrong Hook. That is why Hooks must always run at the top level in the same order."_

## Part 3 — The full pipeline of one state update

```
   ┌─────────────────────────────────────────────────────────────────┐
   │ PHASE 0 — TRIGGER                                               │
   │ setCount(1) is called.                                          │
   │ React pushes an update object onto Hook 0's queue and marks     │
   │ the fiber (and its ancestors) as having pending work.           │
   └────────────────────────────┬────────────────────────────────────┘
                                ▼
   ┌─────────────────────────────────────────────────────────────────┐
   │ PHASE 1 — RENDER (pure, interruptible, no DOM touched)          │
   │ React calls Counter(). useState processes the queue and returns │
   │ the new value. Your function returns a NEW element tree.        │
   │ This phase must be side-effect free — React may run it twice    │
   │ in Strict Mode, or abandon it entirely for a higher-priority    │
   │ update. That is why you never fetch or mutate DOM during render.│
   └────────────────────────────┬────────────────────────────────────┘
                                ▼
   ┌─────────────────────────────────────────────────────────────────┐
   │ PHASE 2 — RECONCILIATION (the "diffing" algorithm)              │
   │ Compare old tree vs new tree, node by node:                     │
   │   • different type  → destroy old subtree, build new one        │
   │   • same type       → keep the DOM node, update changed props   │
   │   • lists           → match children by their `key` prop        │
   │ Output: a minimal list of DOM operations ("effects").           │
   └────────────────────────────┬────────────────────────────────────┘
                                ▼
   ┌─────────────────────────────────────────────────────────────────┐
   │ PHASE 3 — COMMIT (synchronous, cannot be interrupted)           │
   │ Apply the DOM operations. Run cleanup of layout effects, then   │
   │ useLayoutEffect callbacks. Update refs.                         │
   └────────────────────────────┬────────────────────────────────────┘
                                ▼
   ┌─────────────────────────────────────────────────────────────────┐
   │ PHASE 4 — PAINT, then PASSIVE EFFECTS                           │
   │ Browser paints the new pixels. THEN React runs useEffect        │
   │ cleanups and callbacks — asynchronously, so they never block    │
   │ the visual update.                                              │
   └─────────────────────────────────────────────────────────────────┘
```

**The one-sentence version:** _Render is a pure calculation of what the UI should be; commit is the minimal set of DOM edits that makes reality match; effects run afterwards._

## Part 4 — Why the Virtual DOM is fast

A common misconception: "the Virtual DOM is faster than the real DOM." It is not — nothing is faster than doing nothing. The truth is:

- Creating JS objects is **cheap** (microseconds).
- Touching the DOM is **expensive**, because it can trigger layout recalculation and repaint.
- So React does lots of cheap work (build and diff object trees) to minimize expensive work (DOM writes), and **batches** all writes into one pass.

```
   Naive approach:   50 DOM writes, 50 possible reflows
   React approach:   1 diff over cheap objects → 3 actual DOM writes → 1 reflow
```

## Part 5 — Why `key` matters in lists

```jsx
{
  todos.map((todo) => <TodoItem key={todo.id} todo={todo} />);
}
```

During reconciliation, React needs to know _which_ child in the new list corresponds to _which_ child in the old list. Without a `key`, it falls back to matching by **position**.

```
   OLD list:  [A, B, C]        Insert Z at the front
   NEW list:  [Z, A, B, C]

   Matching by POSITION (no key):
     slot 0: A → Z   (rewrite)
     slot 1: B → A   (rewrite)
     slot 2: C → B   (rewrite)
     slot 3: —  → C  (create)
     = 4 operations, and any component STATE inside them
       (like a half-typed input) gets attached to the wrong item.

   Matching by KEY:
     Z is new → insert one node. A, B, C matched by key → untouched.
     = 1 operation, state stays with the right item.
```

**Never use the array index as a key** for lists that can be reordered, filtered, or have items inserted/removed — the index is exactly the positional matching you were trying to escape. Use a stable, unique ID from your data.

## Part 6 — Why effects run _after_ paint

If effects ran during render, the browser could not show anything until every effect (including slow network setup) finished. By deferring `useEffect` until after paint, React guarantees the user sees the UI as fast as possible. (`useLayoutEffect` is the escape hatch that runs _before_ paint — use it only when you must measure or adjust the DOM to prevent a visible flicker.)

## Part 7 — What Strict Mode's double-invocation is telling you

In development, React 18+ intentionally calls your component function twice and mounts/unmounts effects twice. This is not a bug. It is a **detector**: if your component behaves differently when run twice, it is not pure, or your effect is missing a cleanup. Effects that break under double-invocation are precisely the ones that will break in production with concurrent features.

---

# Best Practices

## 1. Keep state as **local** as possible

Put state in the component that needs it. Only move it up when a sibling needs it too.

```
   ❌ Everything in App              ✅ State where it is used
   App { modalOpen, query,           App { user }
         theme, cart, user }          ├── SearchBar { query }
    ├── SearchBar                     ├── Modal { modalOpen }
    ├── Modal                         └── Cart { cart }
    └── Cart
```

**Why professionals do this:** every state change re-renders the owning component _and its entire subtree_. State parked too high re-renders half the app for a change that affects one input. Local state also makes components self-contained and reusable.

## 2. **Lift state up** only to the lowest common ancestor

When two components must share a value, move it to their nearest shared parent and pass the value down as a prop and the setter down as a callback.

```
        ┌──── Parent (owns `filter`) ────┐
        │                                │
   filter ↓                        onFilterChange ↑
        │                                │
   <ProductList/>                  <FilterBar/>
```

## 3. Never store **derived** data in state

```jsx
// ❌ Two sources of truth that can disagree
const [items, setItems] = useState([]);
const [total, setTotal] = useState(0);

// ✅ One source of truth
const [items, setItems] = useState([]);
const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
```

**Why:** if `total` is stored separately, every path that changes `items` must remember to update `total`. Miss one and the cart shows the wrong price — a real bug that has cost real companies real money. Derived values calculated during render are **impossible** to desynchronize.

Only reach for `useMemo` if profiling proves the calculation is genuinely slow.

## 4. Group state that changes together; split state that changes independently

```jsx
// ✅ Related — one object is fine
const [form, setForm] = useState({ email: "", password: "" });

// ✅ Unrelated — separate variables are clearer
const [isMenuOpen, setIsMenuOpen] = useState(false);
const [products, setProducts] = useState([]);
```

## 5. Use the **functional updater** whenever the new value depends on the old

```jsx
setCount((prev) => prev + 1); // ✅ always safe
setItems((prev) => [...prev, newItem]); // ✅ always safe
```

This is never wrong, and it protects you from batching, closures, and async timing all at once.

## 6. Name state with the `x / setX` convention, and booleans with `is` / `has`

`isLoading`, `hasError`, `isModalOpen`, `canSubmit`. Reading `if (isLoading)` should feel like reading English.

## 7. Give `useEffect` one job each

Two unrelated concerns → two effects, each with its own dependency array. Do not create one giant effect with a long dependency list; it will re-run for reasons that have nothing to do with half its body.

## 8. Always clean up in `useEffect`

Any subscription, interval, timeout, event listener, or in-flight request needs a cleanup. Ask yourself: _"If this component disappeared right now, what would still be running?"_ That is your cleanup list.

## 9. Never lie to the dependency array

If the linter says a dependency is missing, add it. If adding it causes an infinite loop, that is a _signal_ — usually the fix is a functional updater, moving a function inside the effect, or wrapping a value in `useCallback`/`useMemo`. Suppressing the lint rule hides the bug; it does not remove it.

## 10. Represent async work as a **status**, not a pile of booleans

```jsx
// ❌ 8 impossible combinations (loading AND error AND success?)
const [isLoading, setIsLoading] = useState(false);
const [isError, setIsError] = useState(false);
const [isSuccess, setIsSuccess] = useState(false);

// ✅ 4 valid states, no illegal combinations possible
const [status, setStatus] = useState("idle"); // "idle" | "loading" | "success" | "error"
```

**Why:** make invalid states _unrepresentable_. This is a principle senior engineers apply everywhere.

## 11. Prefer controlled inputs; use `key` to reset a component

Changing a component's `key` makes React destroy and recreate it with fresh state — the cleanest way to reset a form:

```jsx
<ProfileForm key={selectedUserId} user={user} />
```

## 12. Extract repeated stateful logic into custom Hooks

If you write the same `useState` + `useEffect` pair in three components, that is a custom Hook waiting to be born: `useFetch`, `useDebounce`, `useToggle`, `useWindowSize`.

## 13. Do not reach for a global state library on day one

`useState` → lifting state → `useContext` + `useReducer` → only then Redux/Zustand/Jotai. Most apps never need the last step. Adding a state library to a small app adds ceremony without benefit.

---

# Common Beginner Mistakes

## Mistake 1 — Mutating state directly

```jsx
// ❌
todos.push(newTodo);
setTodos(todos);

// ✅
setTodos((prev) => [...prev, newTodo]);
```

**Why it happens:** in plain JavaScript, `push` is the obvious way to add an item, and `const` does not stop you from mutating an object's contents.
**Why it breaks:** React compares by reference. Same reference → React bails out → no re-render. The data changed; the screen did not.

## Mistake 2 — Expecting state to update immediately

```jsx
setCount(count + 1);
console.log(count); // ❌ still the old value
```

**Why it happens:** it _looks_ like an assignment.
**Why it breaks:** `count` is a constant belonging to this render. The new value exists only in the next render.
**Fix:** if you need to _use_ the new value in the same handler, compute it into a variable first:

```jsx
const next = count + 1;
setCount(next);
console.log(next); // ✅
```

If you need to react to the change, do it in a `useEffect` with `[count]` as a dependency.

## Mistake 3 — Calling the handler instead of passing it

```jsx
<button onClick={handleClick()}>Click</button>     // ❌ runs during render
<button onClick={handleClick}>Click</button>       // ✅ passes the function
<button onClick={() => handleClick(id)}>Click</button>  // ✅ when you need an argument
```

**Why it breaks:** `handleClick()` executes immediately while rendering. If it calls `setState`, you get _"Too many re-renders"_ — render → setState → render → setState → infinite loop.

## Mistake 4 — Missing dependencies in `useEffect`

```jsx
useEffect(() => {
  fetchUser(userId);
}, []); // ❌ never refetches when userId changes
```

**Why it happens:** `[]` is copied from tutorials as "run once."
**Why it breaks:** the effect captured the _first_ `userId` in a closure and will use it forever — a **stale closure**.
**Fix:** `[userId]`.

## Mistake 5 — Causing an infinite render loop

```jsx
useEffect(() => {
  setData({ ...data, loaded: true });
}, [data]); // ❌ effect sets data → data changes → effect runs → ...
```

**Why it breaks:** the effect changes the very thing it depends on. Also note that objects and arrays are compared by _reference_, so `[{...}]` as a dependency is a **new object every render** and always counts as "changed."
**Fix:** depend on primitives (`[data.id]`), use a functional updater, or add a guard so the effect only fires once.

## Mistake 6 — Using the array index as a `key`

```jsx
{todos.map((todo, i) => <Todo key={i} ... />)}   // ❌ if the list can change order
{todos.map(todo => <Todo key={todo.id} ... />)}  // ✅
```

**Why it breaks:** delete the first item and every remaining item's index shifts. React thinks item 0 _changed content_ rather than _was removed_, so internal state (a half-typed input, a checkbox, an animation) sticks to the wrong row.

## Mistake 7 — Conditional Hooks

```jsx
if (user) {
  const [name, setName] = useState(""); // ❌ breaks Hook ordering
}
```

**Fix:** always call the Hook at the top, and put the _condition inside_ the logic instead:

```jsx
const [name, setName] = useState("");
if (!user) return <Login />;
```

## Mistake 8 — Too much state in one place

Putting every value in `App` and passing it down five levels ("prop drilling"). It works, but every change re-renders the world and the code becomes unreadable.
**Fix:** push state down, or use Context for genuinely global values (theme, current user, language).

## Mistake 9 — Storing derived values in state

```jsx
const [items, setItems] = useState([]);
const [count, setCount] = useState(0); // ❌ duplicates items.length
```

**Fix:** `const count = items.length;`

## Mistake 10 — Forgetting `event.preventDefault()` on form submit

The page reloads, all state resets, and it looks like "React deleted my data."

## Mistake 11 — Making the `useEffect` callback `async`

```jsx
useEffect(async () => { ... }, []);   // ❌ returns a Promise, not a cleanup function
```

**Fix:** declare an inner async function and call it, as in Example 4.

## Mistake 12 — Initializing state with an expensive call directly

```jsx
const [data, setData] = useState(expensiveParse(raw)); // ❌ runs every render
const [data, setData] = useState(() => expensiveParse(raw)); // ✅ runs once
```

**Why it happens:** the argument is ignored after the first render, so people assume it is not _evaluated_ after the first render. But JavaScript evaluates arguments _before_ the call — React never gets the chance to skip it. Passing a function defers the work to React's control.

---

# Real Project Example — E-commerce Shopping Cart

Let us assemble everything into a realistic feature.

## The component tree

```
   <App>
     │  state: cart, products, loading
     │
     ├── <Header cartCount={…} />          ← reads derived value
     │
     ├── <ProductList products={…} onAdd={…} />
     │      └── <ProductCard product={…} onAdd={…} />
     │
     └── <Cart items={…} onRemove={…} onQtyChange={…} />
            ├── <CartRow …/>
            └── <CartSummary subtotal={…} shipping={…} total={…} />
```

`cart` lives in `App` because **both** `Header` and `Cart` need it — `App` is the lowest common ancestor.

## The code

```jsx
import { useState, useEffect, useMemo } from "react";

// ---------- Custom Hook: reusable data fetching ----------
function useProducts() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let ignore = false;

    fetch("/api/products")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load products");
        return res.json();
      })
      .then((data) => {
        if (!ignore) {
          setProducts(data);
          setStatus("success");
        }
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });

    return () => {
      ignore = true;
    };
  }, []);

  return { products, status };
}

// ---------- Root component ----------
function App() {
  const { products, status } = useProducts();
  const [cart, setCart] = useState([]); // [{ id, name, price, qty }]

  // --- Add to cart: increment if present, otherwise append ---
  function handleAdd(product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function handleRemove(id) {
    setCart((prev) => prev.filter((item) => item.id !== id));
  }

  function handleQtyChange(id, qty) {
    if (qty < 1) return handleRemove(id);
    setCart((prev) =>
      prev.map((item) => (item.id === id ? { ...item, qty } : item)),
    );
  }

  // --- DERIVED values: never stored in state ---
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 5.99;
  const total = subtotal + shipping;

  if (status === "loading") return <p>Loading products…</p>;
  if (status === "error") return <p>Something went wrong.</p>;

  return (
    <div className="app">
      <Header cartCount={cartCount} />
      <ProductList products={products} onAdd={handleAdd} />
      <Cart
        items={cart}
        subtotal={subtotal}
        shipping={shipping}
        total={total}
        onRemove={handleRemove}
        onQtyChange={handleQtyChange}
      />
    </div>
  );
}

// ---------- Presentational children ----------
function Header({ cartCount }) {
  return (
    <header>
      <h1>My Store</h1>
      <span>🛒 {cartCount}</span>
    </header>
  );
}

function ProductList({ products, onAdd }) {
  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>
          {p.name} — ${p.price.toFixed(2)}
          <button onClick={() => onAdd(p)}>Add to cart</button>
        </li>
      ))}
    </ul>
  );
}

function Cart({ items, subtotal, shipping, total, onRemove, onQtyChange }) {
  if (items.length === 0) return <p>Your cart is empty.</p>;

  return (
    <section>
      {items.map((item) => (
        <div key={item.id}>
          <span>{item.name}</span>
          <input
            type="number"
            min="1"
            value={item.qty}
            onChange={(e) => onQtyChange(item.id, Number(e.target.value))}
          />
          <button onClick={() => onRemove(item.id)}>Remove</button>
        </div>
      ))}
      <p>Subtotal: ${subtotal.toFixed(2)}</p>
      <p>Shipping: {shipping === 0 ? "FREE" : `$${shipping.toFixed(2)}`}</p>
      <p>
        <strong>Total: ${total.toFixed(2)}</strong>
      </p>
    </section>
  );
}
```

## What to notice — this is the exam

1. **One source of truth.** `cart` exists in exactly one place. The badge, the rows, and the total all read from it, so they can never disagree.
2. **Everything derivable is derived.** `cartCount`, `subtotal`, `shipping`, `total` are recalculated on every render. There is no code path that could leave them stale.
3. **Immutable updates everywhere.** `map`, `filter`, and spread — never `push` or direct assignment.
4. **Functional updaters everywhere.** Every update reads the previous cart, so `prev => ...` is mandatory for correctness under batching.
5. **Data down, events up.** Children receive values and callbacks. `ProductCard` does not know what a cart _is_ — it just shouts "this product was added." That makes it reusable on a wishlist page tomorrow.
6. **`key={p.id}`** — stable IDs, so quantity inputs stay attached to the right product when items are removed.
7. **The custom Hook** isolates fetching. `useProducts` can now be reused in an admin dashboard with zero changes.
8. **Status enum, not boolean soup** — `"loading" | "success" | "error"` cannot represent an impossible state.
9. **Race protection** — the `ignore` flag in the cleanup.

## Data flow of a single click

```
   User clicks "Add to cart" on Product 42
        ↓
   ProductCard calls onAdd(product)         ← the prop from App
        ↓
   App.handleAdd runs → setCart(prev => …)
        ↓
   React queues the update, marks App dirty
        ↓
   RENDER: App() runs again, cart has one more item
        ↓
   cartCount, subtotal, shipping, total all recomputed automatically
        ↓
   RECONCILE: diff old tree vs new tree
        ↓
   COMMIT: badge text "0"→"1", new cart row inserted, totals updated
        ↓
   Header, Cart, and CartSummary are now all in sync — for free.
```

That last line is the entire value proposition of React state, demonstrated.

---

# Comparison Tables

## Table 1 — State vs Props

| Aspect              | State                          | Props                                           |
| ------------------- | ------------------------------ | ----------------------------------------------- |
| Where it comes from | Created inside the component   | Passed in from the parent                       |
| Who can change it   | The component itself (`setX`)  | Only the parent                                 |
| Mutable?            | Changed via setter only        | Read-only inside the receiver                   |
| Triggers re-render  | Yes                            | Yes (when the parent re-renders with new props) |
| Analogy             | What is inside your hotel room | The room number the hotel gave you              |
| Purpose             | Remember changing data         | Configure and communicate                       |
| Initial value       | `useState(initial)`            | Provided by parent, or `defaultProps`           |

## Table 2 — Class components vs Function components + Hooks

| Aspect            | Class (legacy)                       | Function + Hooks (modern)      |
| ----------------- | ------------------------------------ | ------------------------------ |
| Declare state     | `this.state = {…}`                   | `const [x, setX] = useState()` |
| Update state      | `this.setState({…})` (merges)        | `setX(newValue)` (replaces)    |
| Side effects      | 3 lifecycle methods                  | one `useEffect`                |
| Cleanup           | `componentWillUnmount`               | the effect's `return` function |
| `this` binding    | Constant source of bugs              | Not applicable                 |
| Reusing logic     | HOCs / render props ("wrapper hell") | Custom Hooks                   |
| Code volume       | High                                 | Low                            |
| Recommended today | ❌ maintenance only                  | ✅                             |

## Table 3 — `useState` vs `useReducer`

| Aspect         | `useState`                 | `useReducer`                         |
| -------------- | -------------------------- | ------------------------------------ |
| Best for       | Simple, independent values | Complex or interdependent state      |
| Update style   | `setX(newValue)`           | `dispatch({ type, payload })`        |
| Logic location | Scattered in handlers      | Centralized in one pure function     |
| Testability    | Needs a component          | Pure function — test in isolation    |
| Debuggability  | Harder to trace            | Every change has a named action      |
| Rule of thumb  | ≤ 3 simple values          | 4+ values, or transitions with rules |

## Table 4 — `useState` vs `useRef`

| Aspect                         | `useState`         | `useRef`                                     |
| ------------------------------ | ------------------ | -------------------------------------------- |
| Persists across renders        | ✅                 | ✅                                           |
| Triggers a re-render on change | ✅                 | ❌                                           |
| How you change it              | `setX(value)`      | `ref.current = value`                        |
| Safe to change during render   | ❌ never           | ⚠️ allowed, but avoid                        |
| Value available immediately    | ❌ next render     | ✅ instantly                                 |
| Typical use                    | Anything displayed | DOM nodes, timer IDs, previous values, flags |

## Table 5 — `useMemo` vs `useCallback` vs `React.memo`

| Tool                    | Caches                          | Returns      | Use when                                     |
| ----------------------- | ------------------------------- | ------------ | -------------------------------------------- |
| `useMemo(fn, deps)`     | The **result** of a calculation | The value    | A computation is genuinely expensive         |
| `useCallback(fn, deps)` | The **function** itself         | The function | Passing a callback to a memoized child       |
| `React.memo(Component)` | The **rendered output**         | A component  | A pure child re-renders with identical props |

Note: `useCallback(fn, deps)` is exactly `useMemo(() => fn, deps)`.

## Table 6 — The three `useEffect` dependency shapes

| Written as              | Runs when                                   | Typical use                                |
| ----------------------- | ------------------------------------------- | ------------------------------------------ |
| `useEffect(fn)`         | After **every** render                      | Rarely correct — usually a bug             |
| `useEffect(fn, [])`     | **Once** after mount (+ cleanup on unmount) | Set up a subscription, fetch once          |
| `useEffect(fn, [a, b])` | On mount, then whenever `a` or `b` changes  | Refetch on ID change, sync to localStorage |

## Table 7 — Controlled vs Uncontrolled inputs

| Aspect                   | Controlled               | Uncontrolled                                |
| ------------------------ | ------------------------ | ------------------------------------------- |
| Source of truth          | React state              | The DOM itself                              |
| Written as               | `value={x} onChange={…}` | `defaultValue` + `ref`                      |
| Live validation          | Easy                     | Awkward                                     |
| Re-renders per keystroke | Yes                      | No                                          |
| Recommended              | ✅ default choice        | For file inputs & simple non-reactive forms |

## Table 8 — `useEffect` vs `useLayoutEffect`

| Aspect         | `useEffect`                           | `useLayoutEffect`                     |
| -------------- | ------------------------------------- | ------------------------------------- |
| Timing         | **After** the browser paints          | **Before** the browser paints         |
| Blocks paint   | No                                    | Yes                                   |
| Use for        | Data fetching, subscriptions, logging | Measuring the DOM, preventing flicker |
| Default choice | ✅                                    | Only when you must                    |

## Table 9 — Which state solution to reach for

| Scope of the data                            | Solution                 |
| -------------------------------------------- | ------------------------ |
| One component                                | `useState`               |
| One component, complex transitions           | `useReducer`             |
| Two siblings                                 | Lift state to the parent |
| Deeply nested, rarely changing (theme, user) | `useContext`             |
| Server data (caching, refetch, sync)         | React Query / SWR        |
| Large app-wide client state                  | Redux Toolkit / Zustand  |

---

# Visual Summary

```
╔══════════════════════════════════════════════════════════════════════════╗
║              CHAPTER MAP — REACT STATE & HOOKS                           ║
╚══════════════════════════════════════════════════════════════════════════╝

                            UI = f(state)
                                  │
        ┌─────────────────────────┴─────────────────────────┐
        ▼                                                   ▼
   ┌─────────┐                                        ┌───────────┐
   │  STATE  │  data that changes + is displayed      │   PROPS   │
   │ (inside)│                                        │ (from parent)
   └────┬────┘                                        └───────────┘
        │
        │  created by
        ▼
   const [value, setValue] = useState(initial)
        │            │              │
        │            │              └── used ONLY on first render
        │            └───────────────── the ONLY legal way to change it
        └────────────────────────────── a frozen snapshot for THIS render


   ─────────────────── THE UPDATE PIPELINE ───────────────────
   setValue(x)
      → schedule  → RENDER (call your fn)  → RECONCILE (diff)
      → COMMIT (minimal DOM writes)        → PAINT → EFFECTS


   ─────────────────── THE THREE GOLDEN RULES ───────────────────
   1. NEVER mutate     →  Copy, Change, Set   ([...arr], {...obj})
   2. NEVER assume immediate  →  the value updates in the NEXT render
   3. DEPENDS on previous?    →  use setX(prev => …)


   ─────────────────── THE HOOK FAMILY ───────────────────
   useState    → a value + a re-render          "remember and announce"
   useReducer  → complex state via actions      "teller with a rulebook"
   useEffect   → side effects + cleanup         "standing instructions"
   useRef      → a value with NO re-render      "sticky note in your pocket"
   useContext  → skip prop drilling             "building PA system"
   useMemo     → cache a VALUE                  "pre-cooked stock"
   useCallback → cache a FUNCTION               "the same chef every time"
   custom hook → reuse LOGIC (not state)        "a recipe, not the meal"


   ─────────────────── RULES OF HOOKS = "TOP" ───────────────────
   T — Top level only (no if / for / nested functions)
   O — Only in components or other Hooks
   P — Prefix the name with "use"
   WHY: React matches Hooks by CALL ORDER in a linked list, not by name.


   ─────────────────── EFFECT MOODS ───────────────────
   useEffect(fn)         → ALWAYS     (every render)
   useEffect(fn, [])     → ONCE       (mount only)
   useEffect(fn, [a])    → ON CHANGE  (when a changes)
   return () => {}       → CLEANUP    (before re-run & on unmount)


   ─────────────────── DATA FLOW ───────────────────
                    Parent (owns state)
                    ↓ props        ↑ callbacks
                    Child (reports events)
              "Data down, events up. One-way flow."
```

---

# Chapter Summary

**The big idea**

- State is data that changes over time and is reflected on screen.
- React's core equation is `UI = f(state)`. You describe the UI for a given state; React handles the DOM.
- This replaces imperative DOM manipulation, which is the main historical source of "screen and data disagree" bugs.

**useState**

- `const [value, setValue] = useState(initial)` — array destructuring so you may name things freely.
- The initial value is used **only** on the first render.
- Each render owns a frozen **snapshot** of state; the new value appears in the _next_ render.
- React **batches** updates from one event into a single re-render.
- Use `setValue(prev => ...)` whenever the new value depends on the old.
- Pass a function to `useState` for **lazy initialization** of expensive initial values.

**Immutability**

- Never mutate. React compares by reference; mutation makes old and new identical, so it skips the re-render.
- **Copy, Change, Set.** `[...arr]`, `{...obj}`, `map`, `filter`.

**Hooks**

- A Hook is a `use`-prefixed function that lets function components use React features.
- **TOP**: Top level, Only in React functions, Prefix with `use`.
- The reason: Hooks live in an ordered linked list per component and are matched by **call index**.

**useEffect**

- For side effects: fetching, subscriptions, timers, DOM APIs, logging.
- Runs **after paint**. Dependency array controls re-runs: always / once / on-change.
- The returned function is **cleanup**, running before the next effect and on unmount.
- Always list every value the effect reads. Suppressing the lint rule hides bugs.

**Other Hooks**

- `useRef` — persist without re-rendering (DOM nodes, timer IDs, previous values).
- `useContext` — avoid prop drilling for genuinely global values.
- `useReducer` — centralize complex state transitions in one pure function.
- `useMemo` / `useCallback` — caching; apply only after measuring a real problem.
- **Custom Hooks** share _logic_, never _state_.

**Internals**

- JSX compiles to `React.createElement` → plain objects → the element tree.
- State lives on **Fiber** nodes, in a per-component Hook list.
- Pipeline: **schedule → render → reconcile → commit → paint → effects**.
- `key` lets reconciliation match list items by identity instead of position.

**Architecture**

- Keep state local; lift only to the lowest common ancestor.
- Never store derived data.
- Make invalid states unrepresentable (status enums, not boolean soup).
- Data down, events up.

---

# Interview Questions

### Q1 (Beginner) — What is state in React, and how is it different from a normal variable?

State is data owned by a component that can change over time and that React watches. Two things make it different from a normal local variable. First, **persistence**: a local variable is recreated from scratch every time the function runs, so it resets on every render; state is stored by React outside your function on the component's Fiber node, so it survives. Second, **reactivity**: changing a local variable is invisible to React, so nothing re-renders; calling the state setter tells React to schedule a re-render, and the screen updates automatically.

### Q2 (Beginner) — Why does `useState` return an array instead of an object?

Arrays destructure by **position**, so you choose the names: `const [count, setCount]`. An object would destructure by **key**, forcing you to rename every time: `const { value: count, setValue: setCount }`. With several state variables per component, that becomes unbearable. It is a deliberate ergonomics decision — React does not care what you name them, so it returns a positional structure.

### Q3 (Beginner/Intermediate) — Why does `console.log` show the old value right after calling the setter?

Because state is a **snapshot per render**. When React calls your component, it hands you a value for `count` that is constant for that entire run of the function. The setter does not reassign that constant — it stores a new value in React's memory and schedules another render. The updated value only exists in the _next_ render's snapshot. People call this "asynchronous", but the precise explanation is the snapshot model, and stating it that way shows deeper understanding.

### Q4 (Intermediate) — What is batching, and what is the practical consequence?

Batching means React groups multiple state updates triggered within the same event into a single re-render, for performance. The practical consequence is that `setCount(count + 1)` three times in a row increments by **one**, not three — because `count` is frozen for that render, so all three calls say "set it to the same value." The fix is the functional updater `setCount(prev => prev + 1)`, which queues three recipes that are applied in sequence. Since React 18, batching is **automatic** everywhere, including inside promises, timeouts, and native event handlers (previously it only applied inside React event handlers).

### Q5 (Intermediate) — Why must state be updated immutably?

React decides whether to re-render by comparing the previous and next values with `Object.is` — a **reference** comparison for objects and arrays. If you mutate the existing object and pass it back, old and new are the same reference, React concludes nothing changed, and skips the re-render. Beyond that, `useEffect` dependencies, `useMemo`, and `React.memo` all rely on comparing old and new values; mutation destroys the "old" value and silently breaks every one of those optimizations. The discipline is: copy, change, set.

### Q6 (Intermediate) — Explain the Rules of Hooks and, more importantly, _why_ they exist.

The rules: call Hooks only at the top level (never inside conditions, loops, or nested functions), and call them only from React function components or other custom Hooks. The reason is internal: React stores a component's Hooks in an ordered linked list on its Fiber node and matches them purely by **call index**, not by variable name. On every render the cursor walks the list in order — first Hook call reads slot 0, second reads slot 1, and so on. A conditional Hook changes how many Hooks run, which shifts every subsequent index, so state gets attached to the wrong Hook. React detects this and throws _"Rendered fewer hooks than expected."_

### Q7 (Intermediate) — What does `useEffect` do, and what do the different dependency arrays mean?

`useEffect` runs **side effects** — work that reaches outside React's rendering, such as data fetching, subscriptions, timers, DOM manipulation, or logging. It runs after the browser has painted, so it never blocks the visual update. Dependencies: no array means "after every render"; `[]` means "once after mount"; `[a, b]` means "after mount, and again whenever `a` or `b` changes." The function you return is the **cleanup**, which React runs before the next execution of the effect and when the component unmounts.

### Q8 (Intermediate) — What is a stale closure, and how do you avoid it?

A closure captures the variables from the render in which it was created. If a callback outlives that render — an interval, a subscription, an event listener, or a debounced function — it keeps reading the _old_ values forever. The classic case is `setInterval(() => setCount(count + 1), 1000)` with `[]` deps: `count` is captured as `0`, so the counter freezes at 1. Fixes: use the functional updater (`prev => prev + 1`) so you never read the captured value, list the dependency so the effect re-creates with fresh values, or store the value in a ref that you keep updated.

### Q9 (Intermediate) — When would you choose `useReducer` over `useState`?

When state transitions become complex: several values that change together, or updates that follow rules ("you cannot check out an empty cart", "moving to 'paid' clears the error"). `useReducer` centralizes all that logic in one pure function, which is easy to unit test with no React involved, and gives every change a named action, which makes debugging and logging far easier. `useState` remains better for a handful of simple, independent values.

### Q10 (Intermediate) — What is the difference between `useState` and `useRef`?

Both persist a value across renders. The difference is the reaction: changing state schedules a re-render; changing `ref.current` does not, and the new value is available immediately rather than next render. So use state for anything the user sees, and refs for things you need to remember but not display — DOM element handles, `setInterval` IDs, the previous value of a prop, or a "has this already run" flag.

### Q11 (Intermediate) — Why does React need `key` in lists, and why is the array index a bad key?

During reconciliation React must match children in the new tree to children in the old tree. Without keys it matches by **position**, so inserting an item at the front makes React think every item's content changed, causing unnecessary DOM work and — worse — leaving component state (a typed input, a checkbox) attached to the wrong item. The array index is just position again, so it reintroduces the exact problem keys were meant to solve. Use a stable unique ID from the data. Index keys are acceptable only for static lists that never reorder, filter, or change length.

### Q12 (Intermediate) — What is a custom Hook, and do two components using the same custom Hook share state?

A custom Hook is a function whose name starts with `use` that calls other Hooks, letting you extract and reuse stateful logic. **No — they do not share state.** Each call site gets its own independent instance of the Hooks inside. Custom Hooks share _logic_, not _values_. To share actual values between components you need lifted state, Context, or an external store.

### Q13 (Intermediate) — Why should you never store derived data in state?

Because it creates two sources of truth that can disagree. If you keep both `items` and `total` in state, every code path that changes `items` must remember to recompute `total` — and one forgotten path means the cart displays the wrong price. Calculating derived values during render makes desynchronization structurally impossible. Only wrap the calculation in `useMemo` if profiling shows it is genuinely expensive.

### Q14 (Advanced-leaning) — Walk me through what React does internally from `setState` to updated pixels.

React pushes an update onto that Hook's queue and marks the Fiber (and its ancestors) as having pending work. In the **render phase** it calls the component function; `useState` processes the queue and returns the new value; the function returns a new element tree. This phase is pure and interruptible — React may discard or repeat it, which is why side effects here are forbidden. In **reconciliation** React diffs the new tree against the old one, matching by element type and by `key` for lists, producing a minimal list of DOM operations. In the **commit phase** it applies those operations synchronously and runs `useLayoutEffect`. The browser then paints, and finally React runs the passive `useEffect` callbacks.

### Q15 (Advanced-leaning) — Why does React 18 Strict Mode run components and effects twice in development?

It is a deliberate detector, not a bug. Double-invoking render surfaces components that are not pure — ones that mutate external variables or produce different output on a second call. Double-mounting effects surfaces effects that are missing a cleanup, since a correctly written effect must survive being set up, torn down, and set up again with no visible difference. These are exactly the components that break under concurrent rendering in production, so Strict Mode makes the failure loud and early. It does not happen in production builds.

---

# Senior Instructor Challenge

Answer these **out loud, in your own words**, without looking at the notes. If you can do all ten, you can teach this chapter.

1. **The elevator explanation.** A backend developer who has never touched React asks: _"Why can't I just change a variable and update the page?"_ Explain React state in under 90 seconds, without using the words "virtual DOM."

2. **The snapshot proof.** Predict the output and explain _why_ — do not just say "it's async":

   ```jsx
   function handleClick() {
     setCount(count + 1);
     setCount(count + 1);
     setTimeout(() => console.log(count), 3000);
   }
   ```

   If `count` is 0 and you click once, what is the final count and what does the log print after 3 seconds? Now change both setters to the functional form and re-answer.

3. **The mutation autopsy.** A teammate writes `cart.push(item); setCart(cart);` and reports: _"The array definitely has the new item — I logged it — but nothing shows on screen."_ Explain exactly what React did and why, in terms of reference comparison. Then explain why the bug sometimes _appears_ to fix itself when an unrelated state changes.

4. **The ordering argument.** Without mentioning "the rules say so", explain from first principles why this crashes, using React's internal storage model:

   ```jsx
   if (loggedIn) {
     const [name, setName] = useState("");
   }
   const [age, setAge] = useState(0);
   ```

   What exactly does `age` read on the render where `loggedIn` flips to `false`?

5. **Choose and defend.** For each, pick `useState`, `useRef`, or "neither — derive it", and defend the choice in one sentence:
   (a) the ID returned by `setInterval`
   (b) whether a dropdown is open
   (c) `firstName + " " + lastName`
   (d) the number of times this component has rendered
   (e) the scroll position, used only to decide whether to show a "back to top" button
   (f) a list of 500 products fetched from an API
   (g) the `<input>` DOM node so you can call `.focus()`

6. **The dependency debate.** A colleague fixes an infinite loop by deleting a dependency and adding `// eslint-disable-next-line`. Explain what bug they have just created instead, and give two legitimate fixes for the original loop.

7. **The reset puzzle.** A `<ProfileForm>` keeps its own `useState` for each field. When the user selects a different profile, the form still shows the _previous_ user's typed values. Explain why in terms of component identity and reconciliation, and give two different fixes — one using `key`, one using `useEffect` — and argue which is better.

8. **Draw the pipeline.** From memory, draw the five stages from `setState` to painted pixels. For each stage, name one thing you must **never** do there and explain why.

9. **The sharing trap.** Two components both call `useCounter()`, a custom Hook wrapping `useState(0)`. A junior developer expects clicking "+" in one to increment the other. Explain why it does not, then describe two ways to make them genuinely share a value.

10. **The architecture question.** You are building the shopping cart from this chapter. Argue _both sides_: when is `useState` in `App` the right answer, and at what specific point would you move `cart` into Context or a store? Name the concrete symptoms that would trigger the migration.

---

# Next Chapter Preview

## Chapter 8 – Component Composition, Context, and Data Flow at Scale

You now know how a component remembers things. The next problem appears the moment your app grows past a few screens:

**The problem you are about to hit.** In this chapter's cart, `cart` lived in `App` and travelled down as props. That worked because the tree was three levels deep. Real apps are ten levels deep, and the current user, the theme, and the language are needed _everywhere_. Passing them through eight components that do not care about them — **prop drilling** — makes every intermediate component fragile and noisy.

**What Chapter 8 covers**

```
   THIS CHAPTER                    NEXT CHAPTER
   ─────────────                   ─────────────
   State inside ONE component  ──► State shared ACROSS MANY components
   Props passed one level      ──► Context: broadcast to any depth
   useState                    ──► useContext + useReducer together
   One component               ──► Composition patterns (children, slots)
   —                           ──► Performance: React.memo, useMemo in practice
   —                           ──► When to graduate to a state library
```

**How it connects to what you just learned**

- **Context is not a replacement for state** — it is a _delivery mechanism_. The state still lives in a `useState` or `useReducer`; Context only changes how far it can travel without props. Everything you learned about snapshots, immutability, and functional updaters applies unchanged.
- **`useReducer` + `useContext` together** is the classic "mini-Redux" pattern, and you already know both halves.
- **The re-render pipeline** you studied in Internal Working is exactly what you will optimize next: understanding that a state change re-renders the owning subtree is what makes `React.memo` and context-splitting make sense instead of feeling like cargo cult.
- **The custom Hook** you wrote (`useLocalStorage`, `useProducts`) becomes the standard way to package a Context consumer: `useCart()` instead of `useContext(CartContext)`.

**Prepare for next chapter by trying this:** take the shopping cart above and add a "Recently Viewed" sidebar and a dark-mode toggle. You will feel the prop-drilling pain yourself — and feeling the problem before seeing the solution is the fastest way to truly understand Context.

> _"You have learned how a component remembers. Next, you will learn how an application remembers."_
