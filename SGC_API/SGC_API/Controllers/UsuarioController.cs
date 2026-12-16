using System.Collections.Generic;
using System.Web.Http;
using SGC_API.Data;
using SGC_API.Models;

namespace SGC_API.Controllers
{
    public class UsuarioController : ApiController
    {
        // GET api/usuario
        public List<Usuario> Get()
        {
            return UsuarioData.Listar();
        }

        // GET api/usuario/5
        public List<Usuario> Get(int id)
        {
            return UsuarioData.Obtener(id);
        }

        // POST api/usuario
        public bool Post([FromBody] Usuario oUsuario)
        {
            return UsuarioData.registrarUsuario(oUsuario);
        }

        // PUT api/usuario
        public bool Put([FromBody] Usuario oUsuario)
        {
            return UsuarioData.actualizarUsuario(oUsuario);
        }

        // DELETE api/usuario/5
        public bool Delete(int id)
        {
            return UsuarioData.eliminarUsuario(id);
        }
    }
}
