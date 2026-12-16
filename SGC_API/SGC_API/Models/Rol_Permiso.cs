using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Rol_Permiso
    {
        public int id_rol { get; set; }
        public int id_permiso { get; set; }  
        public string activo { get; set; }
    }
}