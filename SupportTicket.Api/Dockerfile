FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["SupportTicket.Api/SupportTicket.Api.csproj", "SupportTicket.Api/"]
COPY ["SupportTicket.Application/SupportTicket.Application.csproj", "SupportTicket.Application/"]
COPY ["SupportTicket.Infrastructure/SupportTicket.Infrastructure.csproj", "SupportTicket.Infrastructure/"]
COPY ["SupportTicket.Domain/SupportTicket.Domain.csproj", "SupportTicket.Domain/"]
RUN dotnet restore "./SupportTicket.Api/SupportTicket.Api.csproj"
COPY . .
WORKDIR "/src/SupportTicket.Api"
RUN dotnet build "./SupportTicket.Api.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "./SupportTicket.Api.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "SupportTicket.Api.dll"]
