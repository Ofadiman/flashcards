# Flash Cards

An application for storing and displaying flash cards. Each flash card is a question/answer pair and belongs to a topic, such as React.

## Use cases

### Learning mode

The user picks a topic and reads every question/answer pair for that topic in a single document.

- The application shows all flash cards of the topic on one page.
- Each flash card shows its question together with its answer.

### Quiz mode

The user picks a topic and goes through its flash cards one by one, in random order.

- The application puts all flash cards of the topic into a queue in random order.
- The application shows the question of the first flash card in the queue.
- When the user clicks the flash card, the application shows its answer.
- When the user swipes the flash card left, the application moves it to the end of the queue, so it comes back later.
- When the user swipes the flash card right, the application removes it from the queue.
