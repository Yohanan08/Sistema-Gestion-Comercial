using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Permiso
    {
        public int id_permiso { get; set; }
        public string modulo { get; set; }
        public string accion { get; set; }
    }
}