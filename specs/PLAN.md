# Product: FriendDraw

What it is:
A web app to run Secret Santa and similar gift draws online, with a shared room where everyone joins using a code.

Who it's for:
Groups of friends who live far apart and can't draw names in person.

Problem it solves:
Friends separated by distance have no easy way to organize a gift draw together.

Main things a user can do (V1, no account needed):
- Open the home page and choose: create a draw or enter a room code.
- Create a draw: enter a name, get a room code to share, and see each person's name appear as they join.
- Join a draw: enter a room code and a name, then land in a waiting room.
- In the waiting room, see everyone who is there as small circles with their initials.
- Only the creator can start the draw.
- When the draw starts, each person sees the name of the person they got.
- The result screen has a "Copy" button and a clear warning to save the result.

Rules:
- The creator is also a participant in the draw.
- Minimum 3 people to start the draw. Maximum 50 people per room.
- Nobody can join after the draw has started.
- Only the creator can start the draw.
- The creator can't remove people from the room.
- Nobody can get themselves.
- Names must be unique in a room. If a name is taken, the join is rejected before entering the room, and the person is asked to pick another.
- A room is deleted 5 days after it was created.
- The browser remembers the person (room, name and result) in local storage:
  - If they close the tab or refresh before the draw, they go back to the same room automatically.
  - If they refresh after the draw, they still see their result.
  - This only works on the same browser. Another device or cleared data means the result is lost.

Not doing (for now):
- Login and accounts
- Wish lists of presents
- Being in more than one draw with the same profile
- Removing people from a room
- Viewing the result on another device

Later (V2):
- Create an account and log in (the home page gets these two options).
- Each person keeps a list of presents they'd like.
- After the draw, each person sees who they got and that person's wish list.
- One person can be in multiple draws.
- Viewing your result from any device (comes with accounts).

Open questions:
- None for now.