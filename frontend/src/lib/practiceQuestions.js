export const PRACTICE_QUESTIONS = {
  DSA: [
    {
      id: 'dsa_1',
      question: 'What is the time complexity of searching in a balanced Binary Search Tree (AVL / Red-Black Tree)?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'A balanced tree has height O(log n), so searching visits at most O(log n) nodes.'
    },
    {
      id: 'dsa_2',
      question: 'Which algorithmic paradigm does Dijkstra’s shortest path algorithm use?',
      options: ['Greedy Approach', 'Divide and Conquer', 'Dynamic Programming', 'Backtracking'],
      correctIndex: 0,
      explanation: 'Dijkstra repeatedly selects the unvisited node with the smallest tentative distance, which is a greedy choice.'
    },
    {
      id: 'dsa_3',
      question: 'What data structure combination supports O(1) average-time get and put operations in an LRU cache?',
      options: ['Stack + Array', 'Doubly Linked List + Hash Map', 'Binary Heap + Set', 'Trie + Hash Table'],
      correctIndex: 1,
      explanation: 'The hash map finds entries while the doubly linked list moves or removes them in constant time.'
    },
    {
      id: 'dsa_4',
      question: 'What is the average-case lookup time for a well-distributed hash table?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 0,
      explanation: 'A hash function maps a key directly to a bucket on average. Collisions can make the worst case slower.'
    },
    {
      id: 'dsa_5',
      question: 'Which data structure is typically used by breadth-first search?',
      options: ['Stack', 'Queue', 'Min-heap', 'Hash set only'],
      correctIndex: 1,
      explanation: 'A queue processes discovered vertices in first-in, first-out order, level by level.'
    },
    {
      id: 'dsa_6',
      question: 'A topological ordering can be produced for which kind of graph?',
      options: ['Any undirected graph', 'A graph with a cycle', 'A directed acyclic graph', 'A complete graph only'],
      correctIndex: 2,
      explanation: 'A directed acyclic graph (DAG) has an ordering where every directed edge goes from an earlier to a later vertex.'
    },
    {
      id: 'dsa_7',
      question: 'What is the time complexity of extracting the minimum item from a binary min-heap?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correctIndex: 1,
      explanation: 'After removing the root, restoring the heap property takes time proportional to the heap height, O(log n).'
    },
    {
      id: 'dsa_8',
      question: 'Which technique is most useful when a problem has overlapping subproblems and optimal substructure?',
      options: ['Linear probing', 'Dynamic programming', 'Depth-first search only', 'Randomized partitioning'],
      correctIndex: 1,
      explanation: 'Dynamic programming stores solutions to repeated subproblems and combines them to solve larger instances.'
    }
  ],
  'System Design': [
    {
      id: 'sd_1',
      question: 'Which database isolation level prevents dirty reads but may still allow non-repeatable reads?',
      options: ['Read Uncommitted', 'Read Committed', 'Repeatable Read', 'Serializable'],
      correctIndex: 1,
      explanation: 'Read Committed exposes only committed data, but a later read in the same transaction may see a newer committed value.'
    },
    {
      id: 'sd_2',
      question: 'What is the primary benefit of consistent hashing in a distributed cache?',
      options: [
        'Guarantees ACID transactions across nodes',
        'Minimizes key reassignment when nodes are added or removed',
        'Encrypts cache payloads in transit',
        'Eliminates the need for replication'
      ],
      correctIndex: 1,
      explanation: 'Consistent hashing limits how many keys move when the cluster membership changes.'
    },
    {
      id: 'sd_3',
      question: 'What does horizontal scaling mean?',
      options: [
        'Increasing the CPU and memory of one server',
        'Adding more server instances to share the workload',
        'Reducing the number of database tables',
        'Moving all services into one process'
      ],
      correctIndex: 1,
      explanation: 'Horizontal scaling adds instances, usually behind a load balancer, instead of making one machine larger.'
    },
    {
      id: 'sd_4',
      question: 'In a cache-aside design, what normally happens after a cache miss?',
      options: [
        'The request fails immediately',
        'The application reads from the data store and then populates the cache',
        'The cache deletes all related keys',
        'The database writes the response directly to the client'
      ],
      correctIndex: 1,
      explanation: 'The application loads the missing value from the source of truth, returns it, and commonly caches it for later requests.'
    },
    {
      id: 'sd_5',
      question: 'Why use an idempotency key on a payment request?',
      options: [
        'To encrypt the payment amount',
        'To prevent retries from creating duplicate charges',
        'To increase the transaction timeout',
        'To route payments to a specific database shard'
      ],
      correctIndex: 1,
      explanation: 'The server recognizes repeat requests with the same key and returns the original result rather than performing the operation twice.'
    },
    {
      id: 'sd_6',
      question: 'What is the main purpose of a circuit breaker in a service architecture?',
      options: [
        'To permanently remove an unhealthy service',
        'To stop repeated calls to a failing dependency and allow recovery',
        'To guarantee exactly-once message delivery',
        'To compress requests between services'
      ],
      correctIndex: 1,
      explanation: 'A circuit breaker temporarily rejects calls to a failing dependency, reducing cascading failures while it recovers.'
    },
    {
      id: 'sd_7',
      question: 'What does eventual consistency promise after updates stop?',
      options: [
        'Every read always returns the newest write',
        'Replicas will converge to the same value over time',
        'All writes are processed in one global transaction',
        'Reads never require network communication'
      ],
      correctIndex: 1,
      explanation: 'Replicas may briefly differ, but if no new updates occur, they are expected to converge.'
    }
  ],
  DBMS: [
    {
      id: 'dbms_1',
      question: 'Which index structure is generally suitable for range queries such as salary BETWEEN 50000 AND 100000?',
      options: ['Hash index', 'B+ tree index', 'Bitmap index only', 'Full-text index'],
      correctIndex: 1,
      explanation: 'B+ tree keys are ordered, which supports efficient range scans.'
    },
    {
      id: 'dbms_2',
      question: 'What does the “I” in the ACID properties of relational transactions stand for?',
      options: ['Integrity', 'Immutability', 'Isolation', 'Indexing'],
      correctIndex: 2,
      explanation: 'Isolation controls how concurrent transactions interact and what intermediate state they can observe.'
    },
    {
      id: 'dbms_3',
      question: 'Which statement about a primary key is correct?',
      options: [
        'It may contain duplicate values',
        'It uniquely identifies a row and cannot be NULL',
        'It must always be a string',
        'A table can have many primary keys'
      ],
      correctIndex: 1,
      explanation: 'A primary key uniquely identifies each row and its columns cannot contain NULL values.'
    },
    {
      id: 'dbms_4',
      question: 'Which change is required to satisfy First Normal Form (1NF)?',
      options: [
        'Store one atomic value in each cell',
        'Remove every foreign key',
        'Combine all tables into one',
        'Duplicate each row for faster reads'
      ],
      correctIndex: 0,
      explanation: '1NF requires each field to hold a single atomic value rather than a repeating group or list.'
    },
    {
      id: 'dbms_5',
      question: 'What rows does a LEFT JOIN return?',
      options: [
        'Only rows that match in both tables',
        'Every left-table row and matching right-table data when available',
        'Every right-table row only',
        'Only rows with no match'
      ],
      correctIndex: 1,
      explanation: 'A LEFT JOIN preserves every row from the left table and fills right-side columns with NULL when there is no match.'
    },
    {
      id: 'dbms_6',
      question: 'Which SQL clause groups rows so aggregate functions can be calculated per group?',
      options: ['ORDER BY', 'GROUP BY', 'WHERE', 'LIMIT'],
      correctIndex: 1,
      explanation: 'GROUP BY forms groups of rows, such as one group per department, for aggregate calculations.'
    },
    {
      id: 'dbms_7',
      question: 'What does Durability guarantee in ACID?',
      options: [
        'Uncommitted changes are visible to other transactions',
        'Committed changes survive a system failure',
        'Transactions never run concurrently',
        'Every table has a clustered index'
      ],
      correctIndex: 1,
      explanation: 'Once a transaction is committed, its changes are persisted even if the system later crashes.'
    }
  ],
  'Web Dev': [
    {
      id: 'web_1',
      question: 'Which Node.js queue runs callbacks from process.nextTick before the event loop continues to its next phase?',
      options: ['Check queue', 'Timers queue', 'nextTick queue', 'Poll queue'],
      correctIndex: 2,
      explanation: 'Node.js drains the nextTick queue after the current operation and before moving to the next event-loop phase.'
    },
    {
      id: 'web_2',
      question: 'How does React reconciliation use the Virtual DOM?',
      options: [
        'It executes rendering directly on the GPU',
        'It compares UI trees and applies necessary changes to the real DOM',
        'It caches all HTML files in local storage',
        'It converts JSX to WebAssembly at runtime'
      ],
      correctIndex: 1,
      explanation: 'React compares the previous and next UI descriptions and commits the necessary updates to the DOM.'
    },
    {
      id: 'web_3',
      question: 'Which HTTP method is designed to be idempotent when replacing a resource?',
      options: ['POST', 'PUT', 'CONNECT', 'TRACE'],
      correctIndex: 1,
      explanation: 'Repeating the same PUT request should leave the resource in the same state as applying it once.'
    },
    {
      id: 'web_4',
      question: 'What is the usual distinction between HTTP 401 and HTTP 403?',
      options: [
        '401 means not authenticated; 403 means authenticated but not allowed',
        '401 means missing resource; 403 means server error',
        '401 means redirect; 403 means request succeeded',
        'They have identical meanings'
      ],
      correctIndex: 0,
      explanation: '401 indicates missing or invalid authentication credentials, while 403 indicates the request is understood but forbidden.'
    },
    {
      id: 'web_5',
      question: 'What does statelessness mean in a REST-style service?',
      options: [
        'The server stores no data at all',
        'Each request contains the context needed to process it',
        'Clients cannot cache responses',
        'Every request must use a different URL'
      ],
      correctIndex: 1,
      explanation: 'A stateless server does not rely on conversational client state stored between requests; each request carries necessary context.'
    },
    {
      id: 'web_6',
      question: 'What happens to the promise returned by Promise.all if one input promise rejects?',
      options: [
        'It resolves with the successful results only',
        'It rejects with the first rejection',
        'It retries every promise',
        'It waits forever for all other promises'
      ],
      correctIndex: 1,
      explanation: 'Promise.all rejects as soon as an input rejects; it does not cancel the other input operations.'
    },
    {
      id: 'web_7',
      question: 'Why should React list items use stable keys?',
      options: [
        'To encrypt component state',
        'To help React match items between renders',
        'To force every item to remount',
        'To make array sorting constant time'
      ],
      correctIndex: 1,
      explanation: 'Stable keys help React preserve the identity of list items when their order or contents change.'
    }
  ],
  'Core CS': [
    {
      id: 'core_1',
      question: 'Which option is NOT one of Coffman’s necessary conditions for deadlock?',
      options: ['Mutual exclusion', 'Hold and wait', 'Preemption allowed', 'Circular wait'],
      correctIndex: 2,
      explanation: 'The condition is no preemption. Allowing resources to be preempted can break the deadlock conditions.'
    },
    {
      id: 'core_2',
      question: 'What is the order of packets in a TCP three-way handshake?',
      options: ['SYN → SYN-ACK → ACK', 'ACK → SYN → FIN', 'SYN → ACK → RST', 'HELLO → READY → ACK'],
      correctIndex: 0,
      explanation: 'The client sends SYN, the server replies SYN-ACK, and the client completes the handshake with ACK.'
    },
    {
      id: 'core_3',
      question: 'What does a virtual-memory page table map?',
      options: [
        'Domain names to IP addresses',
        'Virtual page numbers to physical frames',
        'Processes to CPU cores permanently',
        'Files to network ports'
      ],
      correctIndex: 1,
      explanation: 'The page table translates a process’s virtual addresses to physical memory frames, subject to access permissions.'
    },
    {
      id: 'core_4',
      question: 'What is the primary purpose of DNS?',
      options: [
        'Encrypting application data',
        'Resolving domain names to network records such as IP addresses',
        'Assigning CPU time to processes',
        'Compressing HTTP responses'
      ],
      correctIndex: 1,
      explanation: 'DNS lets clients find network records, commonly mapping a hostname to an IP address.'
    },
    {
      id: 'core_5',
      question: 'TCP flow control primarily protects which resource?',
      options: ['The receiver from being overwhelmed', 'The router from malware', 'The sender’s disk space', 'The DNS cache'],
      correctIndex: 0,
      explanation: 'The receiver advertises how much data it can accept so the sender does not overrun its buffer.'
    },
    {
      id: 'core_6',
      question: 'What information is typically preserved during a process context switch?',
      options: [
        'Only the process name',
        'CPU state such as registers and the program counter',
        'Only the contents of the hard drive',
        'The full network routing table'
      ],
      correctIndex: 1,
      explanation: 'The operating system saves the running process state so it can resume later from the correct execution point.'
    },
    {
      id: 'core_7',
      question: 'Why does temporal locality help CPU caches?',
      options: [
        'Recently accessed data is likely to be accessed again soon',
        'All data is accessed exactly once',
        'It prevents cache misses completely',
        'It removes the need for main memory'
      ],
      correctIndex: 0,
      explanation: 'Temporal locality means recently used instructions or data are likely to be used again in the near future.'
    }
  ],
  Aptitude: [
    {
      id: 'apt_1',
      question: 'A 240 m train passes a pole in 24 seconds. How long will it take to pass a 650 m platform?',
      options: ['65 seconds', '89 seconds', '72 seconds', '96 seconds'],
      correctIndex: 1,
      explanation: 'The train travels at 240/24 = 10 m/s. It must cover 240 + 650 = 890 m, which takes 89 seconds.'
    },
    {
      id: 'apt_2',
      question: 'Two fair dice are thrown. What is the probability that their sum is 8?',
      options: ['5/36', '1/6', '7/36', '1/9'],
      correctIndex: 0,
      explanation: 'Five outcomes sum to 8, out of 36 equally likely outcomes, so the probability is 5/36.'
    },
    {
      id: 'apt_3',
      question: 'A jacket costs ₹800 after a 20% discount. What was its original price?',
      options: ['₹960', '₹1,000', '₹1,020', '₹1,200'],
      correctIndex: 1,
      explanation: '₹800 is 80% of the original price. The original price is 800/0.8 = ₹1,000.'
    },
    {
      id: 'apt_4',
      question: 'Worker A finishes a task in 12 days and worker B in 18 days. How long do they take working together?',
      options: ['6 days', '7.2 days', '8 days', '15 days'],
      correctIndex: 1,
      explanation: 'Their combined daily rate is 1/12 + 1/18 = 5/36, so the task takes 36/5 = 7.2 days.'
    },
    {
      id: 'apt_5',
      question: 'A vehicle travels equal distances at 60 km/h and 40 km/h. What is its average speed for the whole trip?',
      options: ['48 km/h', '50 km/h', '52 km/h', '55 km/h'],
      correctIndex: 0,
      explanation: 'For equal distances, average speed is the harmonic mean: 2 × 60 × 40 / (60 + 40) = 48 km/h.'
    },
    {
      id: 'apt_6',
      question: 'What is the amount on ₹1,000 after 2 years at 10% annual compound interest?',
      options: ['₹1,100', '₹1,200', '₹1,210', '₹1,220'],
      correctIndex: 2,
      explanation: 'The amount is 1,000 × 1.1² = ₹1,210.'
    },
    {
      id: 'apt_7',
      question: 'What is the next number in the sequence 3, 6, 12, 24, ...?',
      options: ['30', '36', '42', '48'],
      correctIndex: 3,
      explanation: 'Each term is twice the previous term, so the next number is 24 × 2 = 48.'
    }
  ],
  Behavioral: [
    {
      id: 'beh_1',
      question: 'In the STAR interview framework, what does the “A” stand for?',
      options: ['Agreement', 'Action', 'Analysis', 'Ambition'],
      correctIndex: 1,
      explanation: 'STAR stands for Situation, Task, Action, and Result. Action describes the steps you personally took.'
    },
    {
      id: 'beh_2',
      question: 'When describing a disagreement with a teammate, which approach is strongest?',
      options: [
        'Blame the teammate and focus on who was right',
        'Explain how you listened, discussed options, and worked toward a resolution',
        'Avoid describing your own role',
        'Say disagreements never happen on your team'
      ],
      correctIndex: 1,
      explanation: 'A strong answer shows respectful communication, your contribution, and a constructive outcome.'
    },
    {
      id: 'beh_3',
      question: 'How should you discuss a genuine weakness in an interview?',
      options: [
        'Claim you have no weaknesses',
        'Name a real, manageable area and explain steps you are taking to improve',
        'Choose a weakness unrelated to the role and end the answer',
        'Describe a teammate’s weakness instead'
      ],
      correctIndex: 1,
      explanation: 'Honesty paired with a concrete improvement plan shows self-awareness and accountability.'
    },
    {
      id: 'beh_4',
      question: 'When asked about a past failure, what should your answer emphasize?',
      options: [
        'Why someone else was responsible',
        'What you learned and what you changed afterward',
        'Why the failure did not matter',
        'Only the final result, without context'
      ],
      correctIndex: 1,
      explanation: 'A useful response owns your part, explains the learning, and shows how you applied it later.'
    },
    {
      id: 'beh_5',
      question: 'What is a strong way to answer “Tell me about yourself”?',
      options: [
        'Give a concise professional summary connected to the role',
        'Recite every detail of your life chronologically',
        'Repeat your resume word for word',
        'Talk only about salary expectations'
      ],
      correctIndex: 0,
      explanation: 'A focused present-past-future summary helps the interviewer understand your fit and what you want next.'
    },
    {
      id: 'beh_6',
      question: 'What makes an achievement example most convincing?',
      options: [
        'A broad claim with no details',
        'A specific action and a measurable or observable result',
        'A list of tools without describing impact',
        'A result credited entirely to the team without your role'
      ],
      correctIndex: 1,
      explanation: 'Specific evidence and clear ownership make the impact of your contribution easier to assess.'
    }
  ]
}
