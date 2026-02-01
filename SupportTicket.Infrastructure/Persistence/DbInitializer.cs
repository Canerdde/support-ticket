using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using SupportTicket.Domain.Entities;
using SupportTicket.Infrastructure.Persistence;

namespace SupportTicket.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        Console.WriteLine("[DB] Waiting for database to be ready...");
        bool canConnect = false;
        for (int i = 0; i < 10; i++)
        {
            try 
            {
                // CanConnectAsync is safer than falling into EnsureCreated directly
                canConnect = await context.Database.CanConnectAsync();
                if (canConnect) 
                {
                    Console.WriteLine("[DB] Database connection successful.");
                    break;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[DB] Connection attempt {i+1} failed: {ex.Message}");
            }
            await Task.Delay(3000);
        }

        if (!canConnect)
        {
            Console.WriteLine("[DB] FATAL: Could not connect to database after multiple attempts.");
            return;
        }

        Console.WriteLine("[DB] Applying migrations...");
        await context.Database.MigrateAsync(); 

        string[] roles = { "Admin", "ITPersonnel", "Employee" };
        foreach (var roleName in roles)
        {
            if (!await context.Roles.AnyAsync(r => r.Name == roleName))
            {
                await context.Roles.AddAsync(new Role { Name = roleName });
            }
        }
        await context.SaveChangesAsync();

        // Seed Admin
        if (!await context.Users.AnyAsync(u => u.Email == "admin@support.com"))
        {
            var adminRole = await context.Roles.FirstAsync(r => r.Name == "Admin");
            await context.Users.AddAsync(new User
            {
                Id = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                FirstName = "Admin",
                LastName = "User",
                Email = "admin@support.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
                RoleId = adminRole.Id
            });
        }

        // Seed IT Specialist
        if (!await context.Users.AnyAsync(u => u.Email == "it@support.com"))
        {
            var itRole = await context.Roles.FirstAsync(r => r.Name == "ITPersonnel");
            await context.Users.AddAsync(new User
            {
                Id = Guid.Parse("22222222-2222-2222-2222-222222222222"),
                FirstName = "IT",
                LastName = "Specialist",
                Email = "it@support.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
                RoleId = itRole.Id
            });
        }

        // Seed Standard User
        if (!await context.Users.AnyAsync(u => u.Email == "user@support.com"))
        {
            var empRole = await context.Roles.FirstAsync(r => r.Name == "Employee");
            await context.Users.AddAsync(new User
            {
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"),
                FirstName = "Standard",
                LastName = "User",
                Email = "user@support.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Password123!"),
                RoleId = empRole.Id
            });
        }

        await context.SaveChangesAsync();

        // Use a fixed Guid or check by email for the System Bot
        if (!await context.Users.AnyAsync(u => u.Email == "system@support.com"))
        {
             var adminRole = await context.Roles.FirstAsync(r => r.Name == "Admin");
             var bot = new User
             {
                 Id = Guid.Parse("00000000-0000-0000-0000-000000000001"),
                 FirstName = "System",
                 LastName = "Bot",
                 Email = "system@support.com",
                 PasswordHash = BCrypt.Net.BCrypt.HashPassword("SystemBot123!"),
                 RoleId = adminRole.Id
             };
             await context.Users.AddAsync(bot);
             await context.SaveChangesAsync();
        }

        // Seed KnowledgeBase Articles for AI
        if (!await context.Articles.AnyAsync())
        {
            var articles = new List<Article>
            {
                new Article 
                { 
                    Title = "Şifre Sıfırlama", 
                    Content = "Şifrenizi unuttuysanız giriş ekranındaki 'Şifremi Unuttum' bağlantısını kullanın.",
                    Category = "Hesap",
                    Tags = "şifre,reset,login",
                    AuthorId = (await context.Users.FirstAsync(u => u.Email == "admin@support.com")).Id 
                },
                new Article 
                { 
                    Title = "VPN Bağlantı Sorunu", 
                    Content = "VPN bağlanmıyorsa GlobalProtect istemcisini yeniden başlatın ve sertifikalarınızı kontrol edin.",
                    Category = "Network",
                    Tags = "vpn,bağlantı,network",
                    AuthorId = (await context.Users.FirstAsync(u => u.Email == "admin@support.com")).Id 
                },
                new Article 
                { 
                    Title = "Yazıcı Kurulumu", 
                    Content = "Yeni yazıcı eklemek için Denetim Masası > Aygıtlar ve Yazıcılar > Yazıcı Ekle yolunu izleyin.",
                    Category = "Donanım",
                    Tags = "yazıcı,printer,driver",
                    AuthorId = (await context.Users.FirstAsync(u => u.Email == "admin@support.com")).Id 
                },
                 new Article 
                { 
                    Title = "Outlook E-posta Kurulumu", 
                    Content = "Outlook hesabınızı kurmak için Dosya > Hesap Ekle menüsünü kullanın ve e-posta adresinizi girin.",
                    Category = "Yazılım",
                    Tags = "outlook,mail,eposta",
                    AuthorId = (await context.Users.FirstAsync(u => u.Email == "admin@support.com")).Id 
                }
            };
            await context.Articles.AddRangeAsync(articles);
            await context.SaveChangesAsync();
        }
    }
}
