using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Hook up the SQLite database using the connection string from appsettings.json
builder.Services.AddDbContext<BookstoreContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("BookstoreConnection")));

// Allow the React dev server to call this API
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors();

// GET /api/books — returns a paginated, sorted, optionally category-filtered slice of the books table
// Query params: pageNum (default 1), pageSize (default 5), sortOrder ("asc" | "desc"), category (optional)
app.MapGet("/api/books", async (
    BookstoreContext db,
    int pageNum = 1,
    int pageSize = 5,
    string sortOrder = "asc",
    string? category = null) =>
{
    var query = db.Books.AsQueryable();

    // Filter by category if one was provided
    if (!string.IsNullOrEmpty(category))
    {
        query = query.Where(b => b.Category == category);
    }

    // Sort by title in whichever direction was requested
    query = sortOrder == "desc"
        ? query.OrderByDescending(b => b.Title)
        : query.OrderBy(b => b.Title);

    var totalCount = await query.CountAsync();

    // Skip past previous pages, then grab just this page's worth of books
    var books = await query
        .Skip((pageNum - 1) * pageSize)
        .Take(pageSize)
        .ToListAsync();

    return Results.Ok(new
    {
        books,
        totalCount,
        pageNum,
        pageSize,
        totalPages = (int)Math.Ceiling((double)totalCount / pageSize)
    });
});

// GET /api/books/categories — returns a distinct list of all categories
app.MapGet("/api/books/categories", async (BookstoreContext db) =>
{
    var categories = await db.Books
        .Select(b => b.Category)
        .Distinct()
        .OrderBy(c => c)
        .ToListAsync();

    return Results.Ok(categories);
});

app.Run();
