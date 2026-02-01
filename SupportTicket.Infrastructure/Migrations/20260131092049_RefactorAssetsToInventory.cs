using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SupportTicket.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class RefactorAssetsToInventory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Assets_Users_AssignedToId",
                table: "Assets");

            migrationBuilder.DropIndex(
                name: "IX_Assets_AssignedToId",
                table: "Assets");

            migrationBuilder.DropColumn(
                name: "AssignedToId",
                table: "Assets");

            migrationBuilder.DropColumn(
                name: "Value",
                table: "Assets");

            migrationBuilder.AddColumn<string>(
                name: "AssignedToName",
                table: "Assets",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Location",
                table: "Assets",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "Assets",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AssignedToName",
                table: "Assets");

            migrationBuilder.DropColumn(
                name: "Location",
                table: "Assets");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Assets");

            migrationBuilder.AddColumn<Guid>(
                name: "AssignedToId",
                table: "Assets",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "Value",
                table: "Assets",
                type: "numeric",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.CreateIndex(
                name: "IX_Assets_AssignedToId",
                table: "Assets",
                column: "AssignedToId");

            migrationBuilder.AddForeignKey(
                name: "FK_Assets_Users_AssignedToId",
                table: "Assets",
                column: "AssignedToId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }
    }
}
