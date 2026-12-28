FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
COPY WebApplication1.csproj ./
RUN dotnet restore WebApplication1.csproj
COPY . .
RUN dotnet publish WebApplication1.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_HTTP_PORTS=8080
ENV ASPNETCORE_ENVIRONMENT=Production
ENV ConnectionStrings__DefaultConnection="Data Source=/tmp/expenses.db"
EXPOSE 8080
ENTRYPOINT ["dotnet", "WebApplication1.dll"]
