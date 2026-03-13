import express from 'express';

const app = express();
const port = 3000;

app.use(express.json());

let books = [];

const initializeBooks = () => {
    const sampleBooks = [
        {
            isbn: "978-0451524935",
            title: "1984",
            year: 1949,
            author: "George Orwell"
        },
        {
            isbn: "978-0141439518",
            title: "Pride and Prejudice",
            year: 1813,
            author: "Jane Austen"
        },
        {
            isbn: "978-0743273565",
            title: "The Great Gatsby",
            year: 1925,
            author: "F. Scott Fitzgerald"
        },
        {
            isbn: "978-0061120084",
            title: "To Kill a Mockingbird",
            year: 1960,
            author: "Harper Lee"
        },
        {
            isbn: "978-0544003415",
            title: "The Hobbit",
            year: 1937,
            author: "J.R.R. Tolkien"
        }
    ];
    books = [...sampleBooks];
};
initializeBooks();

const validateBook = (book) => {
    return book.isbn && book.isbn.trim() !== '' &&
           book.title && book.title.trim() !== '' &&
           book.year && typeof book.year === 'number' && book.year > 0 &&
           book.author && book.author.trim() !== '';
};

app.get('/books', (req, res) => {
    res.status(200).json(books);
});

app.get('/books/:isbn', (req, res) => {
    const book = books.find(b => b.isbn === req.params.isbn);
    
    if (!book) {
        return res.status(404).json({ error: 'Book not found' });
    }

    res.status(200).json(book);
});

app.post('/books', (req, res) => {
    const newBook = req.body;
    
    // Validate book data
    if (!validateBook(newBook)) {
        return res.status(422).json({ error: 'Invalid book data. All fields are required and cannot be empty.' });
    }

        // Check if book with same ISBN already exists
    const existingBook = books.find(b => b.isbn === newBook.isbn);
    if (existingBook) {
        return res.status(409).json({ error: 'Book with this ISBN already exists' });
    }
    
    books.push(newBook);
    res.status(201).json(newBook);
});

// PUT /books/{isbn} - Replaces a book completely
app.put('/books/:isbn', (req, res) => {
    const bookIndex = books.findIndex(b => b.isbn === req.params.isbn);
    
    if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
    }
    
    const updatedBook = req.body;
    
    // Validate book data
    if (!validateBook(updatedBook)) {
        return res.status(422).json({ error: 'Invalid book data. All fields are required and cannot be empty.' });
    }
    
    // Ensure ISBN in URL matches the one in body
    if (updatedBook.isbn !== req.params.isbn) {
        return res.status(400).json({ error: 'ISBN in URL does not match ISBN in request body' });
    }
    
    books[bookIndex] = updatedBook;
    res.status(200).json(updatedBook);
});

// DELETE /books/{isbn} - Deletes a book
app.delete('/books/:isbn', (req, res) => {
    const bookIndex = books.findIndex(b => b.isbn === req.params.isbn);
    
    if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
    }
    
    books.splice(bookIndex, 1);
    res.status(204).send();
});

// PATCH /books/{isbn} - Partially updates a book
app.patch('/books/:isbn', (req, res) => {
    const bookIndex = books.findIndex(b => b.isbn === req.params.isbn);
    
    if (bookIndex === -1) {
        return res.status(404).json({ error: 'Book not found' });
    }
    
    const updates = req.body;
    const currentBook = books[bookIndex];
    
    // Create updated book by merging current with updates
    const updatedBook = {
        isbn: updates.isbn || currentBook.isbn,
        title: updates.title || currentBook.title,
        year: updates.year || currentBook.year,
        author: updates.author || currentBook.author
    };
    
    // Validate the updated book data
    if (!validateBook(updatedBook)) {
        return res.status(422).json({ error: 'Invalid book data. All fields are required and cannot be empty.' });
    }

        // If ISBN is being updated, check if new ISBN already exists (except for current book)
    if (updates.isbn && updates.isbn !== currentBook.isbn) {
        const existingBook = books.find(b => b.isbn === updates.isbn);
        if (existingBook) {
            return res.status(409).json({ error: 'Book with this ISBN already exists' });
        }
    }
    
    books[bookIndex] = updatedBook;
    res.status(200).json(updatedBook);
});

app.listen(port, () => {
    console.log(`Library API server running at http://localhost:${port}`);
});

import express from 'express';

/* Lösungsvorschlag: 

const app = express();
const port = 3000;

app.use(express.json());

let books = [
  { isbn: '978-3-16-148410-0', title: 'Der Alchimist', year: 1988, author: 'Paulo Coelho' },
  { isbn: '978-0-7432-7356-5', title: 'Die Verwandlung', year: 1915, author: 'Franz Kafka' },
  { isbn: '978-1-56619-909-4', title: 'Der Herr der Ringe', year: 1954, author: 'J.R.R. Tolkien' }
];

app.get('/books', (_, response) => {
  response.json(books);
});

app.get('/books/:isbn', (request, response) => {
  const isbn = request.params.isbn;
  const book = books.find(b => b.isbn === isbn);
  if (book) {
    response.json(book);
  } else {
    response.status(404).send('Buch nicht gefunden');
  }
});

app.post('/books', (request, response) => {
  const newBook = request.body;
  if (!newBook.isbn || !newBook.title || !newBook.year || !newBook.author) {
    return response.status(422).send('Alle Attribute mÃ¼ssen ausgefÃ¼llt sein');
  }
  books = [...books, newBook];
  response.status(201).json(newBook);
});

app.put('/books/:isbn', (request, response) => {
  const isbn = request.params.isbn;
  const updatedBook = request.body;
  if (!updatedBook.isbn || !updatedBook.title || !updatedBook.year || !updatedBook.author) {
    return response.status(422).send('Alle Attribute mÃ¼ssen ausgefÃ¼llt sein');
  }
  const index = books.findIndex(b => b.isbn === isbn);
  if (index !== -1) {
    books = books.map(b => b.isbn === isbn ? updatedBook : b);
    response.json(updatedBook);
  } else {
    response.status(404).send('Buch nicht gefunden');
  }
});

app.delete('/books/:isbn', (request, response) => {
  const isbn = request.params.isbn;
  const index = books.findIndex(b => b.isbn === isbn);
  if (index !== -1) {
    books = books.filter(b => b.isbn !== isbn);
    response.status(204).send();
  } else {
    response.status(404).send('Buch nicht gefunden');
  }
});

app.patch('/books/:isbn', (request, response) => {
  const isbn = request.params.isbn;
  const updates = request.body;
  const book = books.find(b => b.isbn === isbn);
  if (book) {
    if (updates.isbn === '' || updates.title === '' || updates.year === '' || updates.author === '') {
      return response.status(422).send('Alle Attribute mÃ¼ssen ausgefÃ¼llt sein');
    }
    const updatedBook = { ...book, ...updates };
    books = books.map(b => b.isbn === isbn ? updatedBook : b);
    response.json(updatedBook);
  } else {
    response.status(404).send('Buch nicht gefunden');
  }
});

app.listen(port, () => {
  console.log(`Bibliotheks-API lÃ¤uft auf http://localhost:${port}`);
});
*/