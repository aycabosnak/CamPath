using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CamPath.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class PracticeMinutes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PracticeMinutes",
                table: "Users",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PracticeMinutes",
                table: "Users");
        }
    }
}
