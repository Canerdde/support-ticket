using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SupportTicket.Application.Interfaces;
using SupportTicket.Infrastructure.Persistence;
using SupportTicket.Infrastructure.Persistence.Repositories;
using SupportTicket.Infrastructure.Services;
using SupportTicket.Infrastructure.BackgroundJobs;

namespace SupportTicket.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseNpgsql(configuration.GetConnectionString("DefaultConnection")));

        services.AddScoped(typeof(IRepository<>), typeof(Repository<>));
        services.AddScoped<IJwtProvider, JwtProvider>();
        services.AddScoped<ISLAService, SLAService>();
        services.AddScoped<IAIService, AIService>();
        services.AddSingleton<IEmailService, EmailService>(); // Singleton or Scoped depending on implementation. Simulation is stateless.
        services.AddHostedService<SLAWorker>();
        services.AddHostedService<EmailToTicketWorker>();

        return services;
    }
}
