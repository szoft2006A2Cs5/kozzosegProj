using Microsoft.EntityFrameworkCore;
using KozossegAPI.Model;

namespace KozossegAPI.Model
{
    public class KozossegDbContext : DbContext
    {
        public KozossegDbContext(DbContextOptions<KozossegDbContext> options) : base(options) { }

        public DbSet<Ceg> Cegek { get; set; }
        public DbSet<Munka> Munkak { get; set; }
        public DbSet<Diak> Diakok { get; set; }
        public DbSet<Dokumentum> Dokumentumok { get; set; }
        public DbSet<Jelentkezes> Jelentkezesek { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);



            // Itt rögzítjük a Jelentkezés tábla összetett kulcsát, ahogy a GitarApi-ban láttad
            modelBuilder.Entity<Jelentkezes>()
                .HasKey(j => new { j.munka_id, j.diak_id });

            // Beállítjuk a Cég és a Munka kapcsolatát, mint a meccseknél
            modelBuilder.Entity<Munka>()
                .HasOne(m => m.Ceg)
                .WithMany()
                .HasForeignKey(m => m.ceg_id);
        }
    }
}