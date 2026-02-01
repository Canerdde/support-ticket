using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SupportTicket.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSentimentToTicket : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Sentiment",
                table: "Tickets",
                type: "text",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Sentiment",
                table: "Tickets");
        }
    }
}
