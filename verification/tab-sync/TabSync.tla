---- MODULE TabSync ----
EXTENDS Naturals, Sequences

CONSTANTS Tabs, Writers, MaxChanges, SharedRead, RenderBetweenEvents

VARIABLES stored, state, dirty, view, inFlight, inbox, made, lastWrite

vars == <<stored, state, dirty, view, inFlight, inbox, made, lastWrite>>

Made == 1..made

TypeOK ==
  /\ stored \subseteq 1..MaxChanges
  /\ state \in [Tabs -> SUBSET (1..MaxChanges)]
  /\ dirty \in [Tabs -> BOOLEAN]
  /\ view \in [Tabs -> SUBSET (1..MaxChanges)]
  /\ made \in 0..MaxChanges

Init ==
  /\ stored = {}
  /\ state = [t \in Tabs |-> {}]
  /\ dirty = [t \in Tabs |-> FALSE]
  /\ view = [t \in Tabs |-> {}]
  /\ inFlight = [t \in Tabs |-> <<>>]
  /\ inbox = [t \in Tabs |-> <<>>]
  /\ made = 0
  /\ lastWrite = <<{}, {}>>

Settled(t) == inFlight[t] = <<>> /\ inbox[t] = <<>> /\ ~dirty[t]

Live(t) == inbox[t] = <<>> /\ ~dirty[t]

MayChange(t) == t \in Writers /\ made < MaxChanges

ReadStored(t) == IF SharedRead THEN stored ELSE view[t]

SaveEffect(t, ws) ==
  IF ReadStored(t) = ws
  THEN UNCHANGED <<stored, view, inFlight, lastWrite>>
  ELSE /\ stored' = ws
       /\ view' = [view EXCEPT ![t] = ws]
       /\ lastWrite' = <<stored, ws>>
       /\ inFlight' = [u \in Tabs |->
            IF u # t /\ stored # ws THEN Append(inFlight[u], ws) ELSE inFlight[u]]

Click(t) ==
  /\ MayChange(t)
  /\ Live(t)
  /\ made' = made + 1
  /\ state' = [state EXCEPT ![t] = state[t] \cup {made + 1}]
  /\ SaveEffect(t, state'[t])
  /\ UNCHANGED <<dirty, inbox>>

StrikeTimer(t) ==
  /\ MayChange(t)
  /\ made' = made + 1
  /\ state' = [state EXCEPT ![t] = state[t] \cup {made + 1}]
  /\ dirty' = [dirty EXCEPT ![t] = TRUE]
  /\ UNCHANGED <<stored, view, inFlight, inbox, lastWrite>>

Deliver(t) ==
  /\ inFlight[t] # <<>>
  /\ view' = [view EXCEPT ![t] = Head(inFlight[t])]
  /\ inbox' = [inbox EXCEPT ![t] = Append(inbox[t], Head(inFlight[t]))]
  /\ inFlight' = [inFlight EXCEPT ![t] = Tail(inFlight[t])]
  /\ UNCHANGED <<stored, state, dirty, made, lastWrite>>

StorageEvent(t) ==
  /\ inbox[t] # <<>>
  /\ state' = [state EXCEPT ![t] = Head(inbox[t])]
  /\ dirty' = [dirty EXCEPT ![t] = TRUE]
  /\ inbox' = [inbox EXCEPT ![t] = Tail(inbox[t])]
  /\ UNCHANGED <<stored, view, inFlight, made, lastWrite>>

Render(t) ==
  /\ dirty[t]
  /\ RenderBetweenEvents \/ inbox[t] = <<>>
  /\ dirty' = [dirty EXCEPT ![t] = FALSE]
  /\ SaveEffect(t, state[t])
  /\ UNCHANGED <<state, inbox, made>>

Finished ==
  /\ made = MaxChanges
  /\ \A t \in Tabs : Settled(t)
  /\ UNCHANGED vars

Next ==
  \/ \E t \in Tabs : Click(t) \/ StrikeTimer(t) \/ Deliver(t) \/ StorageEvent(t) \/ Render(t)
  \/ Finished

Spec ==
  /\ Init
  /\ [][Next]_vars
  /\ \A t \in Tabs : WF_vars(Deliver(t)) /\ WF_vars(StorageEvent(t)) /\ WF_vars(Render(t))

NoStaleEcho == ~(lastWrite[2] \subseteq lastWrite[1] /\ lastWrite[2] # lastWrite[1])

Carried(c) ==
  \/ c \in stored
  \/ \E t \in Tabs : c \in state[t]
  \/ \E t \in Tabs : \E i \in 1..Len(inFlight[t]) : c \in inFlight[t][i]
  \/ \E t \in Tabs : \E i \in 1..Len(inbox[t]) : c \in inbox[t][i]

NoLostChange == \A c \in Made : Carried(c)

Agreed == \A t \in Tabs : Settled(t) /\ state[t] = stored

Converge == <>[]Agreed
====
