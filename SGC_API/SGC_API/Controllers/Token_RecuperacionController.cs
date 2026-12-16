using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class Token_RecuperacionController : ApiController
    {
        // GET api/token_recuperacion
        public List<Token_Recuperacion> Get()
        {
            return Token_RecuperacionData.Listar();
        }

        // GET api/token_recuperacion/5
        public List<Token_Recuperacion> Get(int id)
        {
            return Token_RecuperacionData.Obtener(id);
        }

        // POST api/token_recuperacion
        public bool Post([FromBody] Token_Recuperacion oToken)
        {
            return Token_RecuperacionData.registrarTokenRecuperacion(oToken);
        }

        // PUT api/token_recuperacion
        public bool Put([FromBody] Token_Recuperacion oToken)
        {
            return Token_RecuperacionData.actualizarTokenRecuperacion(oToken);
        }

        // DELETE api/token_recuperacion/5
        public bool Delete(int id)
        {
            return Token_RecuperacionData.eliminarTokenRecuperacion(id);
        }
    }
}
