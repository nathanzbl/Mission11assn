using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

// EF Core database context — gives us access to the Books table
public class BookstoreContext : DbContext
{
    public BookstoreContext(DbContextOptions<BookstoreContext> options) : base(options) { }

    public DbSet<Book> Books { get; set; }
}
