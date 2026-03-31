using KozossegAPI.Model;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace KozossegAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CegController : ControllerBase
    {
        private readonly KozossegDbContext _context;
        public CegController(KozossegDbContext context) { _context = context; }
        [Authorize(Policy = "diak.read")]
        [HttpGet]
        public async Task<IActionResult> Get() => Ok(await _context.Cegek.ToListAsync());

        [HttpGet("{id}")]
        public async Task<IActionResult> GetWithDetails(int id)
        {
            var ceg = await _context.Cegek                             
                .Include(c => c.Dokumentumok)    // Gyerek tábla 2
                .FirstOrDefaultAsync(c => c.ceg_id == id);

            return ceg == null ? NotFound() : Ok(ceg);
        }

        [HttpPost]
        public async Task<IActionResult> RegisterCeg(Ceg ceg)
        {
            // 1. Ellenőrizzük, hogy létezik-e már a cég (email vagy adószám alapján)
            if (_context.Cegek.Any(c => c.ceg_email == ceg.ceg_email || c.adoszam == ceg.adoszam))
            {
                return BadRequest("Ez a cég már regisztrálva van!");
            }
            if (_context.Cegek.Any(c => c.telefonszam == ceg.telefonszam))
            {
                return BadRequest("Ez a telefonszám már regisztrálva van!");
            }

            // 2. A TITOK: Itt hasheljük el a jelszót, mielőtt az adatbázisba kerülne
            // A 'ceg.jelszo' a frontendről érkező sima szöveg, amit felülírunk a titkosított változattal
            ceg.jelszo = BCrypt.Net.BCrypt.HashPassword(ceg.jelszo);

            // 3. Mentés az adatbázisba
            _context.Cegek.Add(ceg);
            await _context.SaveChangesAsync();

            return Ok("Cég sikeresen regisztrálva, a jelszó titkosítva!");
        }
    }
}