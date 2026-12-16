using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Usuario
    {
        public int id_usuario { get; set; }
        public string nombre_completo { get; set; }
        public string correo { get; set; }
        public string contrasena_hash { get; set; }
        public int id_rol { get; set; }
        public string estado { get; set; }
        public int intentos_fallidos { get; set; }
        public DateTime? bloqueado_hasta { get; set; }
        public DateTime fecha_creacion { get; set; }
        public DateTime? ultimo_acceso { get; set; }
    }
}