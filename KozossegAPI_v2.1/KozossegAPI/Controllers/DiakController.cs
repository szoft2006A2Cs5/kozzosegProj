using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KozossegAPI.Model;
using BCrypt.Net;
using Microsoft.AspNetCore.Authorization;

namespace KozossegAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DiakController : ControllerBase
    {
        private readonly KozossegDbContext _context;
        public DiakController(KozossegDbContext context) { _context = context; }
        [Authorize(Policy ="Diak.Read")]
        [HttpGet] // Összes regisztrált diák kilistázása
        public async Task<IActionResult> Get() => Ok(await _context.Diakok.ToListAsync());

        [HttpGet("{id}")] // Egy konkrét diák lekérése ID alapján
        public async Task<IActionResult> GetById(int id)
        {
            var diak = await _context.Diakok.FindAsync(id);
            return diak == null ? NotFound() : Ok(diak);
        }

        [HttpPost]
        public async Task<IActionResult> Post(Diak diak)
        {
            var hibak = new List<string>();

            // 1. E-mail ellenőrzés
            if (_context.Diakok.Any(d => d.email == diak.email))
            {
                hibak.Add("Ez az e-mail cím már foglalt!");
            }

            // 2. Telefonszám ellenőrzés
            if (!string.IsNullOrEmpty(diak.telefonszam))
            {
                if (_context.Diakok.Any(d => d.telefonszam == diak.telefonszam))
                {
                    hibak.Add("Ez a telefonszám már regisztrálva van!");
                }
            }

            // Ha van bármilyen hiba, visszaküldjük a listát
            if (hibak.Any())
            {
                return BadRequest(new { messages = hibak });
            }

            try
            {
                // 3. JELSZÓ TITKOSÍTÁSA mentés előtt
                // A BCrypt automatikusan generál sót (salt), így biztonságos lesz a tárolás.
                diak.jelszo = BCrypt.Net.BCrypt.HashPassword(diak.jelszo);

                _context.Diakok.Add(diak);
                await _context.SaveChangesAsync();

                // Biztonsági okokból a visszaküldött objektumból töröljük a jelszót, 
                // hogy ne utazzon feleslegesen a hálózaton.
                diak.jelszo = null;

                return Ok(diak);
            }
            catch (Exception ex)
            {
                // Részletesebb hibaüzenet fejlesztés alatt, de a felhasználónak csak ennyit mutatunk
                return StatusCode(500, new { messages = new List<string> { "Szerver hiba történt a mentés során!" } });
            }
        }

        [HttpPut("{id}")] // Diák adatainak módosítása
        public async Task<IActionResult> Put(int id, Diak diak)
        {
            if (id != diak.diak_id) return BadRequest();
            _context.Entry(diak).State = EntityState.Modified;
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}