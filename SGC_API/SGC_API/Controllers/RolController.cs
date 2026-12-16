using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class RolController : ApiController
    {
        // GET api/rol
        public List<Rol> Get()
        {
            return RolData.Listar();
        }

        // GET api/rol/5
        public List<Rol> Get(int id)
        {
            return RolData.Obtener(id);
        }

        // POST api/rol
        public bool Post([FromBody] Rol oRol)
        {
            return RolData.registrarRol(oRol);
        }

        // PUT api/rol
        public bool Put([FromBody] Rol oRol)
        {
            return RolData.actualizarRol(oRol);
        }

        // DELETE api/rol/5
        public bool Delete(int id)
        {
            return RolData.eliminarRol(id);
        }
    }
}
