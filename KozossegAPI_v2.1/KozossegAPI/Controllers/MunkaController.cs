using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KozossegAPI.Model;

namespace KozossegAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MunkaController : ControllerBase
    {
        private readonly KozossegDbContext _context;
        public MunkaController(KozossegDbContext context) { _context = context; }

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            // Az Include parancs miatt a C# behúzza a munkához tartozó Céget is az adatbázisból!
            var munkak = await _context.Munkak
                .Include(m => m.Ceg) // Figyelj rá, hogy nálad lehet kisbetűs (m.ceg) a modeledben!
                .ToListAsync();

            return Ok(munkak);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var munka = await _context.Munkak.Include(m => m.Ceg).FirstOrDefaultAsync(m => m.munka_id == id);
            return munka == null ? NotFound() : Ok(munka);
        }

        
        [HttpPost]
        public async Task<IActionResult> Post([FromBody] Munka munka)
        {
            // 1. VÉDELEM: Megnézzük, hogy egyáltalán kaptunk-e érvényes Cég ID-t a Reacttől!
            if (munka.ceg_id <= 0)
            {
                return BadRequest(new { message = "Érvénytelen vagy hiányzó ceg_id! Lépj ki, és jelentkezz be újra a weblapon!" });
            }

            try
            {
                // 2. VÉDELEM: Levágjuk a navigációs tulajdonságokat! 
                // Ha a modelledben a változó neve kisbetűs (ceg), akkor írd át kisbetűsre!
                munka.Ceg = null;

                _context.Munkak.Add(munka);
                await _context.SaveChangesAsync();

                return Ok(munka);
            }
            catch (Exception ex)
            {
                // Ha mégis hiba van, ne fagyjon ki a program, hanem írja ki szépen:
                return StatusCode(500, new { message = "Adatbázis hiba történt!", details = ex.InnerException?.Message ?? ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var munka = await _context.Munkak.FindAsync(id);
            if (munka == null) return NotFound();
            _context.Munkak.Remove(munka);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}