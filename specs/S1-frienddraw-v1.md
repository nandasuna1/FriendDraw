# Spec: FriendDraw V1

## Goal
Let a group of distant friends create a shared gift-draw room, join it, and privately see who they received.

## Users
- Creator: creates a room and starts the draw.
- Participant: joins a room, waits in the lobby, and views a result.

## Scope
- In: room creation, joining, waiting lobby, starting a draw, private results, local browser recovery, room limits and expiration.
- Out: accounts, wish lists, removing participants, multiple draws per profile, viewing results on another device.

## Behaviors
### B1: Create a room
- Given: a person is on the home page.
- When: they choose to create a draw and enter their name.
- Then: they become the creator and participant in a room with a shareable code.

### B2: Join a room
- Given: a person has a room code and is not already in the room.
- When: they enter the code and a unique name before the draw starts.
- Then: they enter the waiting room, or see a clear request to choose another name if the name is taken.

### B3: View the waiting room
- Given: a person is in a room before the draw starts.
- When: they open the waiting room.
- Then: they see all participants as circles showing their initials.

### B4: Start the draw
- Given: the creator is in a room with at least three participants.
- When: the creator starts the draw.
- Then: nobody can join, every participant gets exactly one recipient, and nobody gets themselves.

### B5: View and copy a result
- Given: the draw has started.
- When: a participant opens their result.
- Then: they see the assigned person's name, can copy it, and see a clear warning to save the result.

### B6: Return to a room after refreshing
- Given: a person's browser previously remembered a room and participant.
- When: they refresh or reopen the tab before or after the draw.
- Then: they return to the same room and waiting screen or result.

### B7: Enforce room rules
- Given: a room exists.
- When: a person tries to join after it starts, exceed the 50-person limit, or use its code after five days.
- Then: the room does not accept the new person.

## Data
- Room: code, creator, participants, status, and creation time.
- Participant: name and assigned recipient after the draw.
- Browser memory: room code, participant name, and assigned result.

## Build order
Small slices, each usable on its own.
1. [x] Create and join a room, with participant validation and the waiting room.
2. [x] Start a draw and assign one recipient to every participant.
3. [x] Show, copy, and save browser-local results.
4. [x] Restore rooms and results after refresh.
5. [x] Enforce participant limits and five-day room expiration.

## Open questions
-
