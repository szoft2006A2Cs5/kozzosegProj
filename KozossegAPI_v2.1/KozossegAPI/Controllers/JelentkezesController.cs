using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KozossegAPI.Model;

namespace KozossegAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class JelentkezesController : ControllerBase
    {
        private readonly KozossegDbContext _context;
        public JelentkezesController(KozossegDbContext context) { _context = context; }

        [HttpPost]
        public async Task<IActionResult> Post(Jelentkezes jel)
        {
            try
            {
                // 1. ELLENŐRZÉS: Megnézzük, hogy ez a diák jelentkezett-e már erre a munkára
                // (Figyelj arra, hogy a j.munka_id és j.diak_id helyett lehet, hogy nálad nagybetűs j.MunkaId és j.DiakId van a modeledben!)
                bool marJelentkezett = _context.Jelentkezesek.Any(j => j.munka_id == jel.munka_id && j.diak_id == jel.diak_id);

                if (marJelentkezett)
                {
                    // Ha már jelentkezett, akkor 400 Bad Request-et küldünk vissza!
                    return BadRequest(new { message = "Már jelentkeztél erre a munkára!" });
                }

                // 2. MENTÉS: Ha még nem jelentkezett, akkor simán elmentjük
                _context.Jelentkezesek.Add(jel);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Sikeres jelentkezés!" });
            }
            catch (Exception ex)
            {
                // Ha valami teljesen más adatbázis hiba történik
                return StatusCode(500, new { message = "Belső szerverhiba: " + ex.Message });
            }
        }

        [HttpGet("diak/{diakId}")]
        public async Task<IActionResult> GetByDiak(int diakId)
        {
            var list = await _context.Jelentkezesek.Where(j => j.diak_id == diakId).ToListAsync();
            return Ok(list);
        }

        [HttpGet("munka/{munkaId}")]
        public async Task<IActionResult> GetByMunka(int munkaId)
        {
            var list = await _context.Jelentkezesek.Where(j => j.munka_id == munkaId).ToListAsync();
            return Ok(list);
        }
    }
}