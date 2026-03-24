using backend.Data;
using backend.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<BookstoreContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("BookstoreConnection")));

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

app.MapGet("/api/books", async (
    BookstoreContext db,
    int pageNum = 1,
    int pageSize = 5,
    string sortOrder = "asc") =>
{
    var query = db.Books.AsQueryable();

    query = sortOrder == "desc"
        ? query.OrderByDescending(b => b.Title)
        : query.OrderBy(b => b.Title);

    var totalCount = await query.CountAsync();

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

app.Run();
