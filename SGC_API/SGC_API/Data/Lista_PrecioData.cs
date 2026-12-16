using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Lista_PrecioData
    {
        // 1. REGISTRAR LISTA DE PRECIO
        public static bool registrarListaPrecio(Lista_Precio oListaPrecio)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_listas_precios_registrar '{oListaPrecio.nombre}'";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR LISTA DE PRECIO
        public static bool actualizarListaPrecio(Lista_Precio oListaPrecio)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_listas_precios_actualizar {oListaPrecio.id_lista}, '{oListaPrecio.nombre}'";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR LISTA DE PRECIO
        public static bool eliminarListaPrecio(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_listas_precios_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR LISTAS DE PRECIOS
        public static List<Lista_Precio> Listar()
        {
            List<Lista_Precio> oLista = new List<Lista_Precio>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_listas_precios_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Lista_Precio()
                    {
                        id_lista = Convert.ToInt32(dr["id_lista"]),
                        nombre = dr["nombre"].ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER LISTA DE PRECIO POR ID
        public static List<Lista_Precio> Obtener(int id)
        {
            List<Lista_Precio> oLista = new List<Lista_Precio>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_listas_precios_consultar @id_lista = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Lista_Precio()
                    {
                        id_lista = Convert.ToInt32(dr["id_lista"]),
                        nombre = dr["nombre"].ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}