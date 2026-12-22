using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class ProjectRolesInDatabase : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Role",
                table: "ProjectMembers",
                newName: "RoleId");

            migrationBuilder.CreateTable(
                name: "ProjectRoles",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ProjectId = table.Column<int>(type: "integer", nullable: false),
                    Name = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    Description = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    Color = table.Column<int>(type: "integer", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ProjectRoles", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ProjectRoles_Projects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "Projects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RolePermissions",
                columns: table => new
                {
                    RoleId = table.Column<int>(type: "integer", nullable: false),
                    Permission = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RolePermissions", x => new { x.RoleId, x.Permission });
                    table.ForeignKey(
                        name: "FK_RolePermissions_ProjectRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "ProjectRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            // From here to the indexes, written by hand: EF only sees the renamed integer column and
            // would leave the old enum values in it as if they were role ids. The values are a copy
            // of DefaultRoles as it was on this day, on purpose: a migration must not change when
            // that file does.

            // 1. Every project gets the six roles. Color is EpicAccentColor's number.
            migrationBuilder.Sql("""
                INSERT INTO "ProjectRoles" ("ProjectId", "Name", "Description", "Color")
                SELECT p."Id", r.name, r.description, r.color
                FROM "Projects" p
                CROSS JOIN (VALUES
                    ('Admin', 'Can do everything: the work, the team, the roles and the project''s data.', 5),
                    ('Scrum Master', 'Manages sprints and the workflow, creates and deletes tickets.', 2),
                    ('Product Owner', 'Defines epics and priorities, creates and deletes tickets.', 1),
                    ('Developer', 'Creates and works on tickets.', 0),
                    ('QA', 'Creates, tests and updates tickets.', 3),
                    ('Viewer', 'Sees the whole project without changing anything.', NULL)
                ) AS r(name, description, color);
                """);

            // 2. With the permissions the matrix in the code gave them. Viewer has none.
            migrationBuilder.Sql("""
                INSERT INTO "RolePermissions" ("RoleId", "Permission")
                SELECT r."Id", g.permission
                FROM "ProjectRoles" r
                JOIN (VALUES
                    ('Admin', 'TicketsWrite'), ('Admin', 'TicketsDelete'), ('Admin', 'EpicsManage'),
                    ('Admin', 'SprintsManage'), ('Admin', 'WorkflowEdit'), ('Admin', 'ProjectEdit'),
                    ('Admin', 'ProjectArchive'), ('Admin', 'MembersManage'), ('Admin', 'RolesManage'),
                    ('Scrum Master', 'TicketsWrite'), ('Scrum Master', 'TicketsDelete'),
                    ('Scrum Master', 'SprintsManage'), ('Scrum Master', 'WorkflowEdit'),
                    ('Product Owner', 'TicketsWrite'), ('Product Owner', 'TicketsDelete'),
                    ('Product Owner', 'EpicsManage'),
                    ('Developer', 'TicketsWrite'),
                    ('QA', 'TicketsWrite')
                ) AS g(role, permission) ON g.role = r."Name";
                """);

            // 3. Each member moves from the number of the old enum to that role of their own project.
            migrationBuilder.Sql("""
                UPDATE "ProjectMembers" m
                SET "RoleId" = r."Id"
                FROM "ProjectRoles" r
                JOIN (VALUES
                    (0, 'Viewer'), (1, 'QA'), (2, 'Developer'),
                    (3, 'Scrum Master'), (4, 'Product Owner'), (5, 'Admin')
                ) AS old(number, name) ON old.name = r."Name"
                WHERE r."ProjectId" = m."ProjectId" AND old.number = m."RoleId";
                """);

            migrationBuilder.CreateIndex(
                name: "IX_ProjectMembers_RoleId",
                table: "ProjectMembers",
                column: "RoleId");

            migrationBuilder.CreateIndex(
                name: "IX_ProjectRoles_ProjectId_Name",
                table: "ProjectRoles",
                columns: new[] { "ProjectId", "Name" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_ProjectMembers_ProjectRoles_RoleId",
                table: "ProjectMembers",
                column: "RoleId",
                principalTable: "ProjectRoles",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ProjectMembers_ProjectRoles_RoleId",
                table: "ProjectMembers");

            // Back to the numbers of the enum, by the role's name. A role the project created or
            // renamed has no number to go back to: its members come back as Viewer (0).
            migrationBuilder.Sql("""
                UPDATE "ProjectMembers" m
                SET "RoleId" = CASE r."Name"
                    WHEN 'QA' THEN 1
                    WHEN 'Developer' THEN 2
                    WHEN 'Scrum Master' THEN 3
                    WHEN 'Product Owner' THEN 4
                    WHEN 'Admin' THEN 5
                    ELSE 0
                END
                FROM "ProjectRoles" r
                WHERE r."Id" = m."RoleId";
                """);

            migrationBuilder.DropTable(
                name: "RolePermissions");

            migrationBuilder.DropTable(
                name: "ProjectRoles");

            migrationBuilder.DropIndex(
                name: "IX_ProjectMembers_RoleId",
                table: "ProjectMembers");

            migrationBuilder.RenameColumn(
                name: "RoleId",
                table: "ProjectMembers",
                newName: "Role");
        }
    }
}
