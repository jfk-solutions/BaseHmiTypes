#if NETSTANDARD
namespace System.Runtime.CompilerServices;

// Enables init-only properties and records on .NET Standard.
internal static class IsExternalInit
{
}
#endif
